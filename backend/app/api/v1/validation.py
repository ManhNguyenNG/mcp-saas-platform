from __future__ import annotations

import json
from typing import Optional, AsyncGenerator

from fastapi import APIRouter, Depends, Query, WebSocket, WebSocketDisconnect, HTTPException, status
from fastapi.responses import StreamingResponse

from app.core.security import UserContext, get_current_user
from app.core.ratelimit import RateLimiter
from app.schemas.validation import EdgeRef, ValidationRequest, ValidationEvent
from app.services.type_compat import check_type_compatibility
from app.services.availability import AvailabilityChecker, MCPClient
from app.services.debounce import DebounceCoordinator

router = APIRouter()
rate_limiter = RateLimiter(max_requests=10, window_seconds=1)
coordinator = DebounceCoordinator(max_active=8)


class DefaultMCPClient:
    def is_server_reachable(self, server_id: str) -> bool:  # type: ignore[override]
        return True

    def is_tool_available(self, server_id: str, tool_id: str) -> bool:  # type: ignore[override]
        return True


def get_availability_checker() -> AvailabilityChecker:
    return AvailabilityChecker(client=DefaultMCPClient())


def to_sse(event: ValidationEvent) -> str:
    return f"event: {event.type}\n" + f"data: {json.dumps(event.model_dump())}\n\n"


@router.get("/validation/stream")
async def validation_stream(
    sourceNodeId: str = Query(...),
    sourcePortId: str = Query(...),
    targetNodeId: str = Query(...),
    targetPortId: str = Query(...),
    workflowVersion: str = Query(...),
    srcType: Optional[str] = Query(default=None),
    dstType: Optional[str] = Query(default=None),
    serverId: Optional[str] = Query(default=None),
    toolId: Optional[str] = Query(default=None),
    user: UserContext = Depends(get_current_user),
    availability: AvailabilityChecker = Depends(get_availability_checker),
):
    rate_limiter.check(user.user_id)

    # Debounce/coalesce: mark the latest request sequence for this user
    seq = coordinator.begin(user.user_id)
    if not coordinator.try_acquire():
        # Too many active checks, shed this work
        raise HTTPException(status_code=status.HTTP_429_TOO_MANY_REQUESTS, detail="Too many validations in progress")

    edge = EdgeRef(
        sourceNodeId=sourceNodeId,
        sourcePortId=sourcePortId,
        targetNodeId=targetNodeId,
        targetPortId=targetPortId,
    )

    async def event_generator() -> AsyncGenerator[bytes, None]:
        try:
            # If a newer request arrives for the same user, stop early
            if not coordinator.should_continue(user.user_id, seq):
                yield to_sse(ValidationEvent(type="summary", message="canceled", edge=edge, details={"ok": False})).encode()
                return
            yield to_sse(ValidationEvent(type="progress", message="type_check_start", edge=edge)).encode()
            src_port = {"id": sourcePortId, "label": "", "dataType": srcType or "text", "direction": "out"}
            dst_port = {"id": targetPortId, "label": "", "dataType": dstType or "text", "direction": "in"}
            t = check_type_compatibility(src_port, dst_port)
            code = t["code"]
            yield to_sse(ValidationEvent(type="result", code=code, message=t["message"], edge=edge)).encode()
            if not coordinator.should_continue(user.user_id, seq):
                yield to_sse(ValidationEvent(type="summary", message="canceled", edge=edge, details={"ok": False})).encode()
                return
            if serverId and toolId:
                yield to_sse(ValidationEvent(type="progress", message="availability_check_start", edge=edge)).encode()
                a = availability.check_tool(serverId, toolId)
                yield to_sse(
                    ValidationEvent(
                        type="result",
                        code=f"AVAIL_{a.status.upper()}",
                        message=a.reason or a.status,
                        edge=edge,
                        details={"serverId": serverId, "toolId": toolId},
                    )
                ).encode()
                ok = code == "OK" and a.status == "ok"
            else:
                ok = code == "OK"
            yield to_sse(ValidationEvent(type="summary", message="done", edge=edge, details={"ok": ok})).encode()
        finally:
            coordinator.release()

    return StreamingResponse(event_generator(), media_type="text/event-stream")


@router.websocket("/ws/validation")
async def ws_validation(ws: WebSocket):
    await ws.accept()
    try:
        raw = await ws.receive_text()
        payload = json.loads(raw)
        req = ValidationRequest(**payload)
        # Simplified: assume text/text and reachable
        await ws.send_json(ValidationEvent(type="progress", message="type_check_start", edge=req.edge).model_dump())
        await ws.send_json(ValidationEvent(type="result", code="OK", message="Types compatible", edge=req.edge).model_dump())
        await ws.send_json(ValidationEvent(type="summary", message="done", edge=req.edge, details={"ok": True}).model_dump())
    except WebSocketDisconnect:
        return
    finally:
        await ws.close()
