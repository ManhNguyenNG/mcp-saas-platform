# Workflow Builder UI (Feature 1.5)

## Overview
React TypeScript UI for authoring MCP workflows: canvas rendering, nodes/edges, palette drag & drop, real-time validation feedback, and persistence (save/load/import/export).

## Integration
- Backend palette (1.2): `GET /api/v1/mcp/components`
- Real-time validation (1.3): `GET /api/v1/validation/stream`, `WS /api/v1/ws/validation`
- Workflow persistence (1.4): validate/save/load/import/export endpoints

## Stores
- `workflowStore`: graph model, selection, connect, undo/redo, version bump
- `viewportStore`: pan/zoom/fit

## Testing
- Unit: component helpers
- Integration: drag/drop/connect flows with testing-library
- Performance: 200 nodes / 400 edges target 60 FPS

## Status
- Requirements and design ready; see `tasks.md` for implementation plan.
