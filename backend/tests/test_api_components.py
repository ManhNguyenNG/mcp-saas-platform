from fastapi.testclient import TestClient

from app.core.app import app
from app.api.v1 import mcp as mcp_module
from app.schemas.palette import ComponentsResponse, Category, Component

AUTH_OK = {"Authorization": "Bearer u:alice|s:github,aws"}
AUTH_GH_ONLY = {"Authorization": "Bearer u:bob|s:github"}


def test_get_components_default_and_filter():
    client = TestClient(app)

    # Default (all) requires auth
    resp = client.get("/api/v1/mcp/components", headers=AUTH_OK)
    assert resp.status_code == 200
    data = ComponentsResponse(**resp.json())
    assert len(data.categories) >= 1
    assert all(c.serverId in {"github", "aws"} for c in data.components)

    # Filter by serverId within scopes
    resp2 = client.get("/api/v1/mcp/components", params={"serverId": "github"}, headers=AUTH_OK)
    assert resp2.status_code == 200
    data2 = ComponentsResponse(**resp2.json())
    assert all(c.serverId == "github" for c in data2.components)


def test_components_cache_and_refresh(monkeypatch):
    client = TestClient(app)

    class CountingRegistry(mcp_module.InMemoryRegistry):
        def __init__(self):
            super().__init__(servers=[])
            self.calls = 0

        def list_components(self, server_id=None):
            self.calls += 1
            return super().list_components(server_id)

    reg = CountingRegistry()
    cache = mcp_module.InMemoryCache(ttl_seconds=60)
    palette = mcp_module.PaletteService(registry=reg, cache=cache)

    def override_palette():
        return palette

    app.dependency_overrides[mcp_module.get_palette_service] = override_palette

    try:
        # First call → miss → calls=1
        _ = client.get("/api/v1/mcp/components", headers=AUTH_OK)
        assert reg.calls == 1
        # Second call → hit → calls still 1
        _ = client.get("/api/v1/mcp/components", headers=AUTH_OK)
        assert reg.calls == 1
        # Refresh → bypass cache → calls=2
        _ = client.get("/api/v1/mcp/components", params={"refresh": "true"}, headers=AUTH_OK)
        assert reg.calls == 2
    finally:
        app.dependency_overrides.clear()


def test_components_tolerant_failure_returns_cached_or_empty(monkeypatch):
    client = TestClient(app)

    class FailingRegistry:
        def list_components(self, server_id=None):
            raise RuntimeError("boom")

    cache = mcp_module.InMemoryCache(ttl_seconds=60)
    # Seed cache with last-known-good data
    cats = [Category(id="tools", name="Tools", order=1)]
    comps = [Component(id="x", serverId="github", category="tools", name="X")]
    cache.set("components:all", (cats, comps))

    service = mcp_module.PaletteService(registry=FailingRegistry(), cache=cache)

    def override_palette():
        return service

    app.dependency_overrides[mcp_module.get_palette_service] = override_palette

    try:
        resp = client.get("/api/v1/mcp/components", headers=AUTH_GH_ONLY)
        assert resp.status_code == 200
        data = ComponentsResponse(**resp.json())
        # Should return cached and filtered by scopes (github only)
        assert len(data.components) == 1
        assert data.components[0].serverId == "github"
    finally:
        app.dependency_overrides.clear()
