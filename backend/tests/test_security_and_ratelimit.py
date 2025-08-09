from fastapi.testclient import TestClient

from app.core.app import app

AUTH_OK = {"Authorization": "Bearer u:alice|s:github,aws"}
AUTH_GH_ONLY = {"Authorization": "Bearer u:bob|s:github"}
AUTH_BAD = {"Authorization": "Bearer badtoken"}


def test_auth_required_servers():
    client = TestClient(app)
    resp = client.get("/api/v1/mcp/servers")
    assert resp.status_code == 401


def test_scope_filtering_servers():
    client = TestClient(app)
    resp = client.get("/api/v1/mcp/servers", headers=AUTH_GH_ONLY)
    assert resp.status_code == 200
    data = resp.json()
    ids = [s["id"] for s in data["servers"]]
    assert ids == ["github"]


def test_scope_filtering_components():
    client = TestClient(app)
    # With GH-only scopes → components only from github
    resp = client.get("/api/v1/mcp/components", headers=AUTH_GH_ONLY)
    assert resp.status_code == 200
    data = resp.json()
    assert all(c["serverId"] == "github" for c in data["components"]) or len(data["components"]) == 0
    # Asking for aws should return none
    resp2 = client.get("/api/v1/mcp/components", params={"serverId": "aws"}, headers=AUTH_GH_ONLY)
    assert resp2.status_code == 200
    assert resp2.json()["components"] == []


def test_rate_limit_429():
    client = TestClient(app)
    # Hit servers endpoint rapidly to trigger 429
    codes = []
    for _ in range(12):
        r = client.get("/api/v1/mcp/servers", headers=AUTH_OK)
        codes.append(r.status_code)
    assert 429 in codes
