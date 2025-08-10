from __future__ import annotations

from dataclasses import dataclass, field
from typing import Dict, List, Optional

from app.schemas.workflow import WorkflowModel


def bump_patch(version: str) -> str:
    try:
        parts = [int(x) for x in version.split(".")]
        if len(parts) != 3:
            return "0.0.1"
        parts[2] += 1
        return ".".join(str(p) for p in parts)
    except Exception:
        return "0.0.1"


@dataclass
class VersionedWorkflow:
    version: str
    model: WorkflowModel
    checksum: Optional[str] = None


@dataclass
class InMemoryWorkflowRepository:
    store: Dict[str, List[VersionedWorkflow]] = field(default_factory=dict)

    def get_latest(self, workflow_id: str) -> Optional[VersionedWorkflow]:
        versions = self.store.get(workflow_id)
        if not versions:
            return None
        return versions[-1]

    def get_version(self, workflow_id: str, version: str) -> Optional[VersionedWorkflow]:
        versions = self.store.get(workflow_id)
        if not versions:
            return None
        for vw in versions:
            if vw.version == version:
                return vw
        return None

    def save_new_version(self, model: WorkflowModel, checksum: Optional[str], current_version: Optional[str]) -> tuple[VersionedWorkflow, Optional[str]]:
        workflow_id = model.id
        latest = self.get_latest(workflow_id)
        if latest is not None:
            # optimistic concurrency: must match
            if current_version is None or current_version != latest.version:
                return latest, latest.version  # signal conflict by returning latest
            new_version = bump_patch(latest.version)
        else:
            # first save, bump from provided version
            new_version = bump_patch(model.version)
        # persist
        new_model = model.model_copy(update={"version": new_version})
        to_store = VersionedWorkflow(version=new_version, model=new_model, checksum=checksum)
        self.store.setdefault(workflow_id, []).append(to_store)
        return to_store, None
