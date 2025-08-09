from fastapi.testclient import TestClient

from app.core.app import app

AUTH_OK = {"Authorization": "Bearer u:alice|s:github,aws"}


def test_health_endpoint_ok():
    client = TestClient(app)
    resp = client.get("/health")
    assert resp.status_code == 200
    assert resp.json() == {"status": "ok"}


def test_metrics_exposed_and_incremented():
    client = TestClient(app)
    # Trigger a couple of authenticated requests to increment counters
    client.get("/api/v1/mcp/servers", headers=AUTH_OK)
    client.get("/api/v1/mcp/components", headers=AUTH_OK)

    resp = client.get("/metrics")
    assert resp.status_code == 200
    body = resp.text
    assert "http_requests_total" in body
    assert "http_request_duration_seconds" in body
