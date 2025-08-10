from fastapi.testclient import TestClient

from app.core.app import app

AUTH_OK = {"Authorization": "Bearer u:alice|s:github,aws"}


def test_validation_stream_sse_ok():
    client = TestClient(app)
    params = {
        "sourceNodeId": "a",
        "sourcePortId": "o1",
        "targetNodeId": "b",
        "targetPortId": "i1",
        "workflowVersion": "1.0.0",
        "srcType": "text",
        "dstType": "text",
        "serverId": "github",
        "toolId": "search",
    }
    resp = client.get("/api/v1/validation/stream", params=params, headers=AUTH_OK)
    assert resp.status_code == 200
    text = resp.text
    assert "event: progress" in text
    assert "event: result" in text
    assert "event: summary" in text


def test_ws_validation_basic_flow():
    client = TestClient(app)
    with client.websocket_connect("/api/v1/ws/validation") as ws:
        ws.send_json({
            "edge": {
                "sourceNodeId": "a",
                "sourcePortId": "o1",
                "targetNodeId": "b",
                "targetPortId": "i1"
            },
            "workflowVersion": "1.0.0"
        })
        msg1 = ws.receive_json()
        msg2 = ws.receive_json()
        msg3 = ws.receive_json()
        assert msg1["type"] == "progress"
        assert msg2["type"] == "result"
        assert msg3["type"] == "summary"
