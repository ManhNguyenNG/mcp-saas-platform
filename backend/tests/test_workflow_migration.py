from app.schemas.workflow import WorkflowModel
from app.services.workflow_migration import WorkflowMigrator


def test_migration_pass_through_for_current_or_newer():
    m = WorkflowMigrator(current_version="1.0.0", min_supported_version="0.9.0")
    wf = WorkflowModel(id="wf1", version="1.0.0", nodes=[], edges=[])
    res, err = m.migrate_if_needed(wf)
    assert err is None
    assert res.version == "1.0.0"
    wf2 = WorkflowModel(id="wf1", version="1.1.0", nodes=[], edges=[])
    res2, err2 = m.migrate_if_needed(wf2)
    assert err2 is None
    assert res2.version == "1.1.0"


def test_migration_from_n_minus_1():
    m = WorkflowMigrator(current_version="1.0.0", min_supported_version="0.9.0")
    wf = WorkflowModel(id="wf1", version="0.9.0", nodes=[], edges=[])
    res, err = m.migrate_if_needed(wf)
    assert err is None
    assert res.version == "1.0.0"


def test_migration_rejects_older_than_min():
    m = WorkflowMigrator(current_version="1.0.0", min_supported_version="0.9.0")
    wf = WorkflowModel(id="wf1", version="0.8.9", nodes=[], edges=[])
    res, err = m.migrate_if_needed(wf)
    assert res is None
    assert err and err.startswith("unsupported_version:")
