from app.schemas.palette import (
    Server,
    Category,
    Component,
    ServersResponse,
    ComponentsResponse,
)


def test_server_model_valid():
    s = Server(id="srv-1", name="GitHub MCP", type="github", status="online", lastSeenAt="2024-01-01T00:00:00Z")
    assert s.status == "online"
    assert s.model_dump()["id"] == "srv-1"


def test_server_model_invalid_status():
    try:
        Server(id="srv-1", name="X", type="y", status="bad")  # type: ignore[arg-type]
        assert False, "Expected validation error"
    except Exception as e:
        assert "status" in str(e)


def test_component_and_category_models():
    c = Category(id="tools", name="Tools", order=1)
    comp = Component(
        id="tool-1",
        serverId="srv-1",
        category="tools",
        name="Search",
        version="1.0.0",
        description="Performs search",
        capability="tool",
        configSchema={"type": "object", "properties": {"q": {"type": "string"}}},
    )
    resp = ComponentsResponse(categories=[c], components=[comp])
    dumped = resp.model_dump()
    assert dumped["categories"][0]["id"] == "tools"
    assert dumped["components"][0]["serverId"] == "srv-1"


def test_servers_response_schema():
    s1 = Server(id="a", name="A", type="t")
    s2 = Server(id="b", name="B", type="t", status="offline")
    resp = ServersResponse(servers=[s1, s2])
    dumped = resp.model_dump()
    assert len(dumped["servers"]) == 2
    assert dumped["servers"][1]["status"] == "offline"
