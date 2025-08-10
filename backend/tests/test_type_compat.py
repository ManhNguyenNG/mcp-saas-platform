from app.services.type_compat import check_type_compatibility


def test_type_compat_ok():
    src = {"id": "o1", "label": "out", "dataType": "text", "direction": "out"}
    dst = {"id": "i1", "label": "in", "dataType": "text", "direction": "in"}
    res = check_type_compatibility(src, dst)
    assert res["ok"] is True
    assert res["code"] == "OK"


def test_type_compat_direction_invalid():
    src = {"id": "o1", "label": "out", "dataType": "text", "direction": "in"}
    dst = {"id": "i1", "label": "in", "dataType": "text", "direction": "in"}
    res = check_type_compatibility(src, dst)
    assert res["ok"] is False
    assert res["code"] == "DIRECTION_INVALID"


def test_type_compat_type_mismatch():
    src = {"id": "o1", "label": "out", "dataType": "json", "direction": "out"}
    dst = {"id": "i1", "label": "in", "dataType": "text", "direction": "in"}
    res = check_type_compatibility(src, dst)
    assert res["ok"] is False
    assert res["code"] == "TYPE_MISMATCH"


def test_type_compat_port_not_found():
    res = check_type_compatibility(None, None)
    assert res["ok"] is False
    assert res["code"] == "PORT_NOT_FOUND"
