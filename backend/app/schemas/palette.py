from __future__ import annotations

from typing import Literal, Optional
from pydantic import BaseModel, Field, HttpUrl


class Server(BaseModel):
    id: str = Field(..., min_length=1)
    name: str = Field(..., min_length=1)
    type: str = Field(..., min_length=1)
    status: Literal["online", "offline", "unknown"] = "unknown"
    lastSeenAt: Optional[str] = None  # ISO8601


class Category(BaseModel):
    id: str
    name: str
    order: int = 0


class Component(BaseModel):
    id: str
    serverId: str
    category: str
    name: str
    version: str = "0.0.1"
    description: Optional[str] = None
    icon: Optional[HttpUrl] = None
    capability: Literal["tool", "event", "data-source"] = "tool"
    configSchema: Optional[dict] = None


class ServersResponse(BaseModel):
    servers: list[Server]


class ComponentsResponse(BaseModel):
    categories: list[Category]
    components: list[Component]
