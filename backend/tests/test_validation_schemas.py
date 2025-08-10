from pydantic import ValidationError

from app.schemas.validation import (
    EdgeRef,
    ValidationRequest,
    ValidationEvent,
    AvailabilityCheck,
    ValidationIssue,
    ValidationSummary,
)


def test_edge_ref_and_request():
    edge = EdgeRef(sourceNodeId="a", sourcePortId="o1", targetNodeId="b", targetPortId="i1")
    req = ValidationRequest(edge=edge, workflowVersion="1.0.0")
    assert req.workflowVersion == "1.0.0"
    try:
        EdgeRef(sourceNodeId="", sourcePortId="o1", targetNodeId="b", targetPortId="i1")
        assert False, "Expected validation error for empty sourceNodeId"
    except ValidationError:
        pass


def test_validation_event_variants():
    e1 = ValidationEvent(type="progress", message="checking")
    e2 = ValidationEvent(type="result", code="TYPE_OK")
    e3 = ValidationEvent(type="summary", details={"ok": True})
    e4 = ValidationEvent(type="error", code="EXC", message="boom")
    assert e1.type == "progress"
    assert e4.code == "EXC"


def test_availability_and_summary():
    a = AvailabilityCheck(serverId="github", toolId="search", status="ok")
    assert a.status == "ok"
    issue = ValidationIssue(code="PORT_MISMATCH", message="types differ", severity="error")
    s = ValidationSummary(valid=False, issues=[issue])
    assert not s.valid
    assert s.issues[0].code == "PORT_MISMATCH"
