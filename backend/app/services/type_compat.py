from __future__ import annotations

from typing import Literal, TypedDict

Direction = Literal["in", "out"]


class PortDescriptor(TypedDict):
    id: str
    label: str
    dataType: str
    direction: Direction


class CompatResult(TypedDict, total=False):
    ok: bool
    code: str
    message: str


def check_type_compatibility(source: PortDescriptor | None, target: PortDescriptor | None) -> CompatResult:
    if source is None or target is None:
        return {"ok": False, "code": "PORT_NOT_FOUND", "message": "Source or target port not found"}
    if source["direction"] != "out" or target["direction"] != "in":
        return {"ok": False, "code": "DIRECTION_INVALID", "message": "Connection must be out -> in"}
    if source["dataType"] != target["dataType"]:
        return {"ok": False, "code": "TYPE_MISMATCH", "message": "Port data types are incompatible"}
    return {"ok": True, "code": "OK", "message": "Types compatible"}
