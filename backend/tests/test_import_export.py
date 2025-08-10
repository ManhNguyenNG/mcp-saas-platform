from app.schemas.workflow import WorkflowModel, NodeModel, EdgeModel, PortModel
from app.services.import_export import export_workflow, import_workflow


def build_wf():
    n1 = NodeModel(id="a", type="x", name="A", x=0, y=0, z=0, ports=[PortModel(id="o1", label="out", dataType="text", direction="out")])
    n2 = NodeModel(id="b", type="x", name="B", x=100, y=100, z=0, ports=[PortModel(id="i1", label="in", dataType="text", direction="in")])
    e = EdgeModel(id="e1", sourceNodeId="a", sourcePortId="o1", targetNodeId="b", targetPortId="i1")
    return WorkflowModel(id="wf1", version="1.0.0", nodes=[n1, n2], edges=[e])


def test_export_import_roundtrip():
    wf = build_wf()
    blob = export_workflow(wf)
    wf2, checksum = import_workflow(blob)
    assert wf2.id == wf.id
    assert checksum


def test_import_rejects_invalid_checksum():
    wf = build_wf()
    blob = export_workflow(wf)
    tampered = blob.replace("wf1", "wf2")
    try:
        import_workflow(tampered)
        assert False, "Expected invalid_checksum"
    except ValueError as e:
        assert str(e) == "invalid_checksum"
