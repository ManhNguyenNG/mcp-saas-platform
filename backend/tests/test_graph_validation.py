from app.schemas.workflow import WorkflowModel, NodeModel, EdgeModel, PortModel
from app.services.graph_validation import validate_workflow, compute_workflow_checksum


def build_simple_wf(valid=True):
    n1 = NodeModel(id="a", type="x", name="A", x=0, y=0, z=0, ports=[PortModel(id="o1", label="out", dataType="text", direction="out")])
    n2 = NodeModel(id="b", type="x", name="B", x=100, y=100, z=0, ports=[PortModel(id="i1", label="in", dataType="text", direction="in")])
    edges = [EdgeModel(id="e1", sourceNodeId="a", sourcePortId="o1", targetNodeId="b", targetPortId="i1")] if valid else []
    wf = WorkflowModel(id="wf1", version="1.0.0", nodes=[n1, n2], edges=edges)
    return wf


def test_graph_validation_ok():
    wf = build_simple_wf(valid=True)
    rep = validate_workflow(wf)
    assert rep.valid is True
    assert rep.checksum


def test_graph_validation_disconnected_input():
    wf = build_simple_wf(valid=False)
    rep = validate_workflow(wf)
    assert rep.valid is False
    assert any(err.code == "DISCONNECTED_INPUT" for err in rep.errors)
    assert rep.checksum is None


def test_graph_validation_type_mismatch():
    n1 = NodeModel(id="a", type="x", name="A", x=0, y=0, z=0, ports=[PortModel(id="o1", label="out", dataType="json", direction="out")])
    n2 = NodeModel(id="b", type="x", name="B", x=100, y=100, z=0, ports=[PortModel(id="i1", label="in", dataType="text", direction="in")])
    e = EdgeModel(id="e1", sourceNodeId="a", sourcePortId="o1", targetNodeId="b", targetPortId="i1")
    wf = WorkflowModel(id="wf1", version="1.0.0", nodes=[n1, n2], edges=[e])
    rep = validate_workflow(wf)
    assert rep.valid is False
    assert any(err.code == "PORT_MISMATCH" for err in rep.errors)
    assert rep.checksum is None
