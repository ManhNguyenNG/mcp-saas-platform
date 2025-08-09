from __future__ import annotations

from dataclasses import dataclass
from typing import Protocol, Optional, Tuple
from time import time

from fastapi import APIRouter, Depends, Query

from app.schemas.palette import Server, ServersResponse, Category, Component, ComponentsResponse
from app.core.security import UserContext, get_current_user
from app.core.ratelimit import RateLimiter

router = APIRouter()

# rate limiter instance (simple in-memory for demo/tests)
rate_limiter = RateLimiter(max_requests=10, window_seconds=1)


class Registry(Protocol):
    def list_servers(self) -> list[Server]:
        ...

    def list_components(self, server_id: Optional[str] = None) -> tuple[list[Category], list[Component]]:
        ...


@dataclass
class InMemoryRegistry:
    servers: list[Server]

    def list_servers(self) -> list[Server]:
        return self.servers

    def list_components(self, server_id: Optional[str] = None) -> tuple[list[Category], list[Component]]:
        categories = [
            Category(id="tools", name="Tools", order=1),
            Category(id="events", name="Events", order=2),
        ]
        comps: list[Component] = [
            Component(
                id="gh-search",
                serverId="github",
                category="tools",
                name="GitHub Search",
                version="1.0.0",
                description="Search repositories and issues",
                capability="tool",
                configSchema={
                    "type": "object",
                    "required": ["q"],
                    "properties": {"q": {"type": "string"}},
                },
            ),
            Component(
                id="aws-sts",
                serverId="aws",
                category="tools",
                name="AWS STS Caller Identity",
                version="1.0.0",
                description="Get AWS caller identity",
                capability="tool",
                configSchema={"type": "object", "properties": {}},
            ),
        ]
        if server_id:
            comps = [c for c in comps if c.serverId == server_id]
        return categories, comps


class InMemoryCache:
    def __init__(self, ttl_seconds: int = 60) -> None:
        self.ttl_seconds = ttl_seconds
        self._store: dict[str, tuple[float, object]] = {}

    def _is_expired(self, expires_at: float) -> bool:
        return time() > expires_at

    def get(self, key: str) -> Optional[object]:
        item = self._store.get(key)
        if not item:
            return None
        expires_at, value = item
        if self._is_expired(expires_at):
            self._store.pop(key, None)
            return None
        return value

    def set(self, key: str, value: object) -> None:
        self._store[key] = (time() + self.ttl_seconds, value)


@dataclass
class PaletteService:
    registry: Registry
    cache: InMemoryCache

    def _cache_key(self, server_id: Optional[str]) -> str:
        return f"components:{server_id or 'all'}"

    def get_components(self, server_id: Optional[str], refresh: bool = False) -> tuple[list[Category], list[Component]]:
        key = self._cache_key(server_id)
        if not refresh:
            cached = self.cache.get(key)
            if cached is not None:
                return cached  # type: ignore[return-value]
        categories, components = self.registry.list_components(server_id)
        self.cache.set(key, (categories, components))
        return categories, components


_default_registry = InMemoryRegistry(
    servers=[
        Server(id="github", name="GitHub MCP", type="github", status="online"),
        Server(id="aws", name="AWS MCP", type="aws", status="unknown"),
    ]
)
_default_palette_service = PaletteService(registry=_default_registry, cache=InMemoryCache(ttl_seconds=60))


def get_registry() -> Registry:
    return _default_registry


def get_palette_service() -> PaletteService:
    return _default_palette_service


@router.get("/mcp/servers", response_model=ServersResponse)
async def get_mcp_servers(
    user: UserContext = Depends(get_current_user),
    registry: Registry = Depends(get_registry),
) -> ServersResponse:
    rate_limiter.check(user.user_id)
    try:
        servers = registry.list_servers()
        # Scope filter: only servers in user.scopes
        servers = [s for s in servers if s.id in user.scopes]
    except Exception:
        servers = []
    return ServersResponse(servers=servers)


@router.get("/mcp/components", response_model=ComponentsResponse)
async def get_mcp_components(
    serverId: Optional[str] = Query(default=None, alias="serverId"),
    refresh: bool = Query(default=False),
    user: UserContext = Depends(get_current_user),
    palette: PaletteService = Depends(get_palette_service),
) -> ComponentsResponse:
    rate_limiter.check(user.user_id)
    # Enforce scope: if serverId supplied, it must be within user scopes
    if serverId is not None and serverId not in user.scopes:
        return ComponentsResponse(categories=[], components=[])
    try:
        categories, components = palette.get_components(server_id=serverId, refresh=refresh)
        # Also filter components by user scopes
        components = [c for c in components if c.serverId in user.scopes]
        # Filter categories to those referenced by remaining components
        used_cats = {c.category for c in components}
        categories = [cat for cat in categories if cat.id in used_cats]
    except Exception:
        key = palette._cache_key(serverId)
        cached = palette.cache.get(key)
        if cached is not None:
            categories, components = cached  # type: ignore[assignment]
            components = [c for c in components if c.serverId in user.scopes]
            used_cats = {c.category for c in components}
            categories = [cat for cat in categories if cat.id in used_cats]
        else:
            categories, components = [], []
    return ComponentsResponse(categories=categories, components=components)
