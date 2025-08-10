from app.schemas.workflow import WorkflowModel
from app.services.workflow_repo import InMemoryWorkflowRepository


def test_first_save_bumps_from_model_version():
    repo = InMemoryWorkflowRepository()
    wf = WorkflowModel(id="wf1", version="1.2.3", nodes=[], edges=[])
    saved, conflict = repo.save_new_version(model=wf, checksum=None, current_version=None)
    assert conflict is None
    assert saved.version == "1.2.4"
    latest = repo.get_latest("wf1")
    assert latest is not None and latest.version == "1.2.4"


def test_optimistic_concurrency_conflict():
    repo = InMemoryWorkflowRepository()
    wf = WorkflowModel(id="wf1", version="0.0.1", nodes=[], edges=[])
    saved, _ = repo.save_new_version(model=wf, checksum=None, current_version=None)
    # Second save with stale version should conflict
    wf2 = wf.model_copy()
    latest = repo.get_latest("wf1")
    assert latest
    stale_version = "0.0.1"
    latest_version = latest.version
    returned, conflict = repo.save_new_version(model=wf2, checksum=None, current_version=stale_version)
    assert conflict == latest_version
    assert returned.version == latest_version


def test_save_with_matching_version_succeeds():
    repo = InMemoryWorkflowRepository()
    wf = WorkflowModel(id="wf1", version="0.0.1", nodes=[], edges=[])
    saved, _ = repo.save_new_version(model=wf, checksum=None, current_version=None)
    # Save again with current latest
    latest = repo.get_latest("wf1")
    saved2, conflict = repo.save_new_version(model=wf, checksum=None, current_version=latest.version)
    assert conflict is None
    assert saved2.version != saved.version
    assert repo.get_latest("wf1").version == saved2.version
