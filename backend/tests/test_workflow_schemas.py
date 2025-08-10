from app.schemas.workflow import (
    WorkflowModel,
    NodeModel,
    EdgeModel,
    PortModel,
    ValidationReport,
    ValidationIssue,
    ERR_PORT_MISMATCH,
)


def test_workflow_model_basic():
    n1 = NodeModel(id="a", type="x", name="A", x=0, y=0, z=0, ports=[PortModel(id="o1", label="out", dataType="text", direction="out")])
    n2 = NodeModel(id="b", type="x", name="B", x=100, y=100, z=0, ports=[PortModel(id="i1", label="in", dataType="text", direction="in")])
    e = EdgeModel(id="e1", sourceNodeId="a", sourcePortId="o1", targetNodeId="b", targetPortId="i1")
    wf = WorkflowModel(id="wf1", version="1.2.3", nodes=[n1, n2], edges=[e])
    dumped = wf.model_dump()
    assert dumped["id"] == "wf1"
    assert len(dumped["nodes"]) == 2
    assert len(dumped["edges"]) == 1


def test_validation_report_shape():
    issue = ValidationIssue(code=ERR_PORT_MISMATCH, message="types differ", edgeId="e1")
    report = ValidationReport(valid=False, errors=[issue], warnings=[])
    assert report.valid is False
    assert report.errors[0].code == ERR_PORT_MISMATCH
