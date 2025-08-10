from __future__ import annotations

from typing import Literal, Optional, Dict, Any, List
from pydantic import BaseModel, Field


class EdgeRef(BaseModel):
    sourceNodeId: str = Field(..., min_length=1)
    sourcePortId: str = Field(..., min_length=1)
    targetNodeId: str = Field(..., min_length=1)
    targetPortId: str = Field(..., min_length=1)


class ValidationRequest(BaseModel):
    edge: EdgeRef
    workflowVersion: str = Field(..., min_length=1)
    # Optional: future extension to include subset of model context
    context: Optional[Dict[str, Any]] = None


ValidationEventType = Literal["progress", "result", "summary", "error"]


class ValidationEvent(BaseModel):
    type: ValidationEventType
    code: Optional[str] = None
    message: Optional[str] = None
    nodeId: Optional[str] = None
    edge: Optional[EdgeRef] = None
    details: Optional[Dict[str, Any]] = None


AvailabilityStatus = Literal["ok", "unreachable", "disabled", "unknown"]


class AvailabilityCheck(BaseModel):
    serverId: str
    toolId: str
    status: AvailabilityStatus = "unknown"
    reason: Optional[str] = None


class ValidationIssue(BaseModel):
    code: str
    message: str
    nodeId: Optional[str] = None
    edge: Optional[EdgeRef] = None
    severity: Literal["error", "warning"] = "error"


class ValidationSummary(BaseModel):
    valid: bool
    issues: List[ValidationIssue] = Field(default_factory=list)
