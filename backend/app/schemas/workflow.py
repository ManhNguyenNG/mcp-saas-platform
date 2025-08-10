from __future__ import annotations

from typing import Literal, Optional, List, Dict, Any
from pydantic import BaseModel, Field


PortDirection = Literal["in", "out"]


class PortModel(BaseModel):
    id: str
    label: str
    dataType: str
    direction: PortDirection


class NodeModel(BaseModel):
    id: str
    type: str
    name: str
    x: int
    y: int
    z: int
    ports: List[PortModel] = Field(default_factory=list)
    configRequired: Optional[bool] = None


class EdgeModel(BaseModel):
    id: str
    sourceNodeId: str
    sourcePortId: str
    targetNodeId: str
    targetPortId: str


class WorkflowModel(BaseModel):
    id: str
    version: str = "0.0.1"
    nodes: List[NodeModel] = Field(default_factory=list)
    edges: List[EdgeModel] = Field(default_factory=list)
    metadata: Optional[Dict[str, Any]] = None


# Error taxonomy (common codes)
ERR_PORT_MISMATCH = "PORT_MISMATCH"
ERR_DIRECTION_INVALID = "DIRECTION_INVALID"
ERR_PORT_NOT_FOUND = "PORT_NOT_FOUND"
ERR_NODE_CONFIG_INVALID = "NODE_CONFIG_INVALID"
ERR_DISCONNECTED_INPUT = "DISCONNECTED_INPUT"
ERR_VERSION_CONFLICT = "VERSION_CONFLICT"


class ValidationIssue(BaseModel):
    code: str
    message: str
    nodeId: Optional[str] = None
    edgeId: Optional[str] = None
    severity: Literal["error", "warning"] = "error"
    path: Optional[str] = None


class ValidationReport(BaseModel):
    valid: bool
    errors: List[ValidationIssue] = Field(default_factory=list)
    warnings: List[ValidationIssue] = Field(default_factory=list)
    checksum: Optional[str] = None
