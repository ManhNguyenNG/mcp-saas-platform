from __future__ import annotations

import time
from dataclasses import dataclass, field
from typing import Protocol, Dict, Optional

from app.schemas.validation import AvailabilityCheck


class MCPClient(Protocol):
    def is_server_reachable(self, server_id: str) -> bool: ...

    def is_tool_available(self, server_id: str, tool_id: str) -> bool: ...


@dataclass
class CircuitBreaker:
    failure_threshold: int = 3
    cooloff_seconds: float = 2.0
    failure_count: int = 0
    open_until_ts: float = 0.0

    def allow_request(self, now: Optional[float] = None) -> bool:
        now = now or time.time()
        if self.open_until_ts > now:
            return False
        return True

    def record_success(self) -> None:
        self.failure_count = 0
        self.open_until_ts = 0.0

    def record_failure(self, now: Optional[float] = None) -> None:
        now = now or time.time()
        self.failure_count += 1
        if self.failure_count >= self.failure_threshold:
            self.open_until_ts = now + self.cooloff_seconds
            self.failure_count = 0


@dataclass
class AvailabilityChecker:
    client: MCPClient
    failure_threshold: int = 3
    cooloff_seconds: float = 2.0
    breakers: Dict[str, CircuitBreaker] = field(default_factory=dict)

    def _get_breaker(self, server_id: str) -> CircuitBreaker:
        br = self.breakers.get(server_id)
        if br is None:
            br = CircuitBreaker(self.failure_threshold, self.cooloff_seconds)
            self.breakers[server_id] = br
        return br

    def check_tool(self, server_id: str, tool_id: str) -> AvailabilityCheck:
        br = self._get_breaker(server_id)
        if not br.allow_request():
            return AvailabilityCheck(serverId=server_id, toolId=tool_id, status="unknown", reason="circuit_open")
        try:
            if not self.client.is_server_reachable(server_id):
                br.record_failure()
                return AvailabilityCheck(serverId=server_id, toolId=tool_id, status="unreachable", reason="server_unreachable")
            if not self.client.is_tool_available(server_id, tool_id):
                # considered a success path (server reachable) but tool disabled
                br.record_success()
                return AvailabilityCheck(serverId=server_id, toolId=tool_id, status="disabled", reason="tool_disabled")
            # success
            br.record_success()
            return AvailabilityCheck(serverId=server_id, toolId=tool_id, status="ok")
        except TimeoutError:
            br.record_failure()
            return AvailabilityCheck(serverId=server_id, toolId=tool_id, status="unreachable", reason="timeout")
        except Exception:
            br.record_failure()
            return AvailabilityCheck(serverId=server_id, toolId=tool_id, status="unreachable", reason="error")
