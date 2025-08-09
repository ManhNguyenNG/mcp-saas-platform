# Design Document

## Overview
Backend service exposes a categorized MCP component palette by aggregating capabilities from registered MCP servers. Provides secure, cached endpoints for frontend consumption.

## Architecture
- FastAPI application with service layer and repository layer
- Redis (or in-memory fallback) cache for component metadata
- AuthN/AuthZ middleware; rate limiting
- Observability: structured logging, metrics, health checks

### Component Diagram
```mermaid
flowchart LR
  Client -->|HTTP| API[FastAPI REST]
  API --> SVC[PaletteService]
  SVC --> REG[ServerRegistry]
  SVC --> CACHE[(Redis Cache)]
  REG --> MCP1[MCP Server A]
  REG --> MCP2[MCP Server B]
```

## Data Models (backend)
- Server: `{ id, name, type, status, lastSeenAt }`
- Component: `{ id, serverId, category, name, version, description, icon, capability, configSchema? }`
- Category: `{ id, name, order }`

## API Endpoints
- GET `/api/v1/mcp/servers` → `[Server]` (status tolerant to partial failures)
- GET `/api/v1/mcp/components` → `{ categories: Category[], components: Component[] }`
  - Query: `serverId?`, `refresh?=true` to force refresh

## Caching Strategy
- Read-through cache with TTL; background refresh for stale entries
- Warm cache on startup (optional)

## Security
- AuthN: JWT/OAuth2 bearer
- AuthZ: filter servers/components by user scope/tenant
- Quotas: rate limiting and 429 with retry headers

## Error Handling
- Timeouts and circuit breakers when querying MCP servers
- Partial responses with per-server error annotations
- Standardized error envelope `{ code, message, details }`

## Testing Strategy
- Unit: PaletteService aggregation, schema mapping
- Integration: API tests with mocked MCP servers and Redis
- Contract: JSON schema validation of responses
- Performance: P95 latency under 300ms with warm cache
