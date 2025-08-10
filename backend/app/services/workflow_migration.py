from __future__ import annotations

from dataclasses import dataclass
from typing import Optional, Tuple

from app.schemas.workflow import WorkflowModel


def parse_semver(v: str) -> Tuple[int, int, int]:
    try:
        major, minor, patch = (int(x) for x in v.split("."))
        return major, minor, patch
    except Exception:
        return 0, 0, 0


def cmp_semver(a: str, b: str) -> int:
    am, an, ap = parse_semver(a)
    bm, bn, bp = parse_semver(b)
    return (am - bm) or (an - bn) or (ap - bp)


@dataclass
class WorkflowMigrator:
    current_version: str = "1.0.0"
    min_supported_version: str = "0.9.0"  # N-1 baseline

    def migrate_if_needed(self, model: WorkflowModel) -> Tuple[Optional[WorkflowModel], Optional[str]]:
        v = model.version
        # If newer or equal than current, return as-is
        if cmp_semver(v, self.current_version) >= 0:
            return model, None
        # If too old (< min_supported_version), reject
        if cmp_semver(v, self.min_supported_version) < 0:
            return None, f"unsupported_version:{v}"
        # Otherwise migrate from N-1 to current (no structural changes for now)
        migrated = model.model_copy(update={"version": self.current_version})
        # Ensure arrays and defaults present (defensive)
        if migrated.nodes is None:
            migrated.nodes = []
        if migrated.edges is None:
            migrated.edges = []
        return migrated, None
