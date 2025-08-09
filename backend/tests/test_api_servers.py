from fastapi.testclient import TestClient

from app.core.app import app
from app.api.v1 import mcp as mcp_module
from app.schemas.palette import Server, ServersResponse

AUTH_OK = {"Authorization": "Bearer u:alice|s:github,aws"}


def test_get_servers_ok():
    client = TestClient(app)
    resp = client.get("/api/v1/mcp/servers", headers=AUTH_OK)
    assert resp.status_code == 200
    data = ServersResponse(**resp.json())
    assert all(s.id in {"github", "aws"} for s in data.servers)
    assert any(s.id == "github" for s in data.servers)


def test_get_servers_registry_failure(monkeypatch):
    client = TestClient(app)

    class FailingRegistry:
        def list_servers(self):
            raise RuntimeError("boom")

    def get_registry_override():
        return FailingRegistry()

    app.dependency_overrides[mcp_module.get_registry] = get_registry_override

    try:
        resp = client.get("/api/v1/mcp/servers", headers=AUTH_OK)
        assert resp.status_code == 200
        data = resp.json()
        assert data["servers"] == []
    finally:
        app.dependency_overrides.clear()
