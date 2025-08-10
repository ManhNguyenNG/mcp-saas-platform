from __future__ import annotations

import hashlib
import json
from typing import Dict, List

from app.schemas.workflow import (
    WorkflowModel,
    NodeModel,
    EdgeModel,
    ValidationReport,
    ValidationIssue,
    ERR_PORT_MISMATCH,
    ERR_DIRECTION_INVALID,
    ERR_PORT_NOT_FOUND,
    ERR_NODE_CONFIG_INVALID,
    ERR_DISCONNECTED_INPUT,
)
from app.services.type_compat import check_type_compatibility


def compute_workflow_checksum(wf: WorkflowModel) -> str:
    # Deterministic serialization: sort nodes and edges by id, include version
    nodes = sorted(
        [
            {
                "id": n.id,
                "type": n.type,
                "name": n.name,
                "x": n.x,
                "y": n.y,
                "z": n.z,
                "ports": sorted(
                    [
                        {
                            "id": p.id,
                            "label": p.label,
                            "dataType": p.dataType,
                            "direction": p.direction,
                        }
                        for p in n.ports
                    ],
                    key=lambda p: p["id"],
                ),
            }
            for n in wf.nodes
        ],
        key=lambda n: n["id"],
    )
    edges = sorted(
        [
            {
                "id": e.id,
                "sourceNodeId": e.sourceNodeId,
                "sourcePortId": e.sourcePortId,
                "targetNodeId": e.targetNodeId,
                "targetPortId": e.targetPortId,
            }
            for e in wf.edges
        ],
        key=lambda e: e["id"],
    )
    payload = {"id": wf.id, "version": wf.version, "nodes": nodes, "edges": edges}
    data = json.dumps(payload, separators=(",", ":"), sort_keys=True).encode()
    return hashlib.sha256(data).hexdigest()


def _index_nodes_ports(wf: WorkflowModel) -> tuple[Dict[str, NodeModel], Dict[tuple[str, str], str]]:
    node_by_id: Dict[str, NodeModel] = {n.id: n for n in wf.nodes}
    # map (nodeId, portId) -> portDirection for quick checks; store dataType too in separate map? We'll re-find port.
    port_dir: Dict[tuple[str, str], str] = {}
    for n in wf.nodes:
        for p in n.ports:
            port_dir[(n.id, p.id)] = p.direction
    return node_by_id, port_dir


def validate_workflow(wf: WorkflowModel) -> ValidationReport:
    errors: List[ValidationIssue] = []
    warnings: List[ValidationIssue] = []
    node_by_id, _ = _index_nodes_ports(wf)

    # Edge validations
    for e in wf.edges:
        src = node_by_id.get(e.sourceNodeId)
        dst = node_by_id.get(e.targetNodeId)
        if src is None or dst is None:
            errors.append(
                ValidationIssue(
                    code=ERR_PORT_NOT_FOUND,
                    message="Source or target node not found",
                    edgeId=e.id,
                )
            )
            continue
        src_port = next((p for p in src.ports if p.id == e.sourcePortId), None)
        dst_port = next((p for p in dst.ports if p.id == e.targetPortId), None)
        if src_port is None or dst_port is None:
            errors.append(
                ValidationIssue(
                    code=ERR_PORT_NOT_FOUND,
                    message="Source or target port not found",
                    edgeId=e.id,
                )
            )
            continue
        # Direction and type
        t = check_type_compatibility(
            {
                "id": src_port.id,
                "label": src_port.label,
                "dataType": src_port.dataType,
                "direction": src_port.direction,
            },
            {
                "id": dst_port.id,
                "label": dst_port.label,
                "dataType": dst_port.dataType,
                "direction": dst_port.direction,
            },
        )
        if not t["ok"]:
            code = t["code"]
            if code == "TYPE_MISMATCH":
                err_code = ERR_PORT_MISMATCH
            elif code == "DIRECTION_INVALID":
                err_code = ERR_DIRECTION_INVALID
            else:
                err_code = ERR_PORT_NOT_FOUND
            errors.append(
                ValidationIssue(
                    code=err_code,
                    message=t["message"],
                    edgeId=e.id,
                )
            )

    # Disconnected inputs: for each node input port, ensure at least one incoming edge
    incoming = {(ed.targetNodeId, ed.targetPortId) for ed in wf.edges}
    for n in wf.nodes:
        for p in n.ports:
            if p.direction == "in" and (n.id, p.id) not in incoming:
                errors.append(
                    ValidationIssue(
                        code=ERR_DISCONNECTED_INPUT,
                        message=f"Input port {p.id} has no incoming edge",
                        nodeId=n.id,
                        path=f"nodes[{n.id}].ports[{p.id}]",
                    )
                )

    # Configuration checks: if node.configRequired and metadata.nodeConfigs missing entry
    node_configs = None
    if wf.metadata and isinstance(wf.metadata, dict):
        node_configs = wf.metadata.get("nodeConfigs") if isinstance(wf.metadata.get("nodeConfigs"), dict) else None
    for n in wf.nodes:
        if n.configRequired:
            has_cfg = node_configs is not None and n.id in node_configs
            if not has_cfg:
                errors.append(
                    ValidationIssue(
                        code=ERR_NODE_CONFIG_INVALID,
                        message="Node configuration required but missing",
                        nodeId=n.id,
                        path=f"nodes[{n.id}]",
                    )
                )

    valid = len(errors) == 0
    checksum = compute_workflow_checksum(wf) if valid else None
    return ValidationReport(valid=valid, errors=errors, warnings=warnings, checksum=checksum)
