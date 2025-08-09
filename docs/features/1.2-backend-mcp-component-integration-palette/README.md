# MCP Component Palette Backend (Sub-feature 1.2)

## Overview
Aggregates capabilities from MCP servers to expose a categorized component palette for the frontend.

## APIs
- GET `/api/v1/mcp/servers`
- GET `/api/v1/mcp/components` (filters: `serverId?`, `refresh?`)

## Dependencies
- FastAPI, Redis (optional), Auth (JWT/OAuth2)

## Traceability
- Requirements: R1 (servers list), R2 (components), R3 (cache/refresh), R4 (security/quotas)

## Testing
- Unit: service aggregation
- Integration: API + cache + mocked MCP servers
- Contract: response schemas

## Status
- Planning complete; implement per `tasks.md`
