from __future__ import annotations

import json
from typing import Tuple

from app.schemas.workflow import WorkflowModel
from app.services.graph_validation import compute_workflow_checksum

SCHEMA_VERSION = "1.0.0"


def export_workflow(model: WorkflowModel) -> str:
    checksum = compute_workflow_checksum(model)
    payload = {
        "schemaVersion": SCHEMA_VERSION,
        "workflow": model.model_dump(),
        "checksum": checksum,
    }
    return json.dumps(payload, separators=(",", ":"), sort_keys=True)


def import_workflow(data: str) -> Tuple[WorkflowModel, str]:
    parsed = json.loads(data)
    if not isinstance(parsed, dict) or "workflow" not in parsed or "checksum" not in parsed:
        raise ValueError("invalid_format")
    wf = WorkflowModel(**parsed["workflow"])
    expected = compute_workflow_checksum(wf)
    if parsed["checksum"] != expected:
        raise ValueError("invalid_checksum")
    return wf, expected
