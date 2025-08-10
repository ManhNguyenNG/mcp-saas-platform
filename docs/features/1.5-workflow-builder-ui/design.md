# Design Document

## Overview
The Workflow Builder UI renders a performant graph canvas for MCP workflows, integrates with backend palette (1.2), real-time validation (1.3), and save/load/import/export (1.4). It is implemented in React TypeScript using Zustand stores (`workflowStore`, `viewportStore`).

## Architecture
- React component hierarchy
  - `WorkflowBuilderPage`
    - `Toolbar` (save/load/import/export, snapping toggle)
    - `PalettePanel` (search, categories, draggable items)
    - `CanvasViewport` (pan/zoom, grid, event capture)
      - `EdgesLayer` (SVG/CANVAS edges)
      - `NodesLayer` (nodes with ports)
      - `SelectionMarquee`
    - `Toasts`/`StatusOverlay`
- State
  - Canvas and graph state held in Zustand stores
  - Server data fetched via REST; real-time via SSE/WS
- Rendering
  - Prefer SVG for edges and divs for nodes; measure performance and switch to canvas if needed

## Components and Interfaces
- `WorkflowBuilderPage`
  - props: none
  - responsibilities: orchestrate layout, fetch palette, wire actions
- `PalettePanel`
  - fetch `/api/v1/mcp/components`
  - expose draggable `ComponentCard` items with metadata
- `CanvasViewport`
  - props: none; reads `viewportStore` and `workflowStore`
  - handles pointer events: pan/zoom; drag node; port connect initiation
- `NodeView`
  - props: node; renders ports and provides ARIA labels
- `EdgeView`
  - props: edge; computes path between node anchors; shows validation status
- `SelectionMarquee`
  - props: active rect; updates selection via store

## Data Flows
- Add node: drag from `PalettePanel` → drop on `CanvasViewport` → `workflowStore.addNode`
- Connect ports: pointer down on out port → preview edge → drop on in port → call `/api/v1/validation/stream` → render status + `connectPorts` if OK
- Save: validate via backend (`/api/v1/workflows/validate`) → show errors or call save → optimistic version update on success
- Load: GET workflow → `WorkflowMigrator` on backend → hydrate stores
- Import/Export: file dialog → `import_workflow`/`export_workflow` endpoints or local helper

## Integration Endpoints
- Palette: `GET /api/v1/mcp/components`
- Validation realtime: `GET /api/v1/validation/stream` (SSE), `WS /api/v1/ws/validation`
- Validation full: `POST /api/v1/workflows/validate`
- Save: `POST /api/v1/workflows`
- Load: `GET /api/v1/workflows/{id}`, `GET /api/v1/workflows/{id}/versions/{version}`
- Import/Export: `POST /api/v1/workflows/import`, `GET /api/v1/workflows/{id}/export`

## Error Handling
- Palette errors: toast + retry
- SSE errors: auto-retry with backoff; WS fallback; cancel on newer request
- Save conflicts: modal with latest version; user can reload
- Import invalid checksum: block import; show message

## Testing Strategy
- Unit: component logic (pure helpers); store interactions already covered
- Integration: rendering canvas with sample graph; drag/drop flows via testing-library + pointer events
- Contract: mock server handlers for endpoints
- Performance: scripted test to render 200/400 and measure frame timings (profiling build)

## Diagram
```mermaid
flowchart LR
  Palette[PalettePanel]
  Canvas[CanvasViewport]
  Store[Zustand Stores]
  SSE[SSE/WS]
  API[Backend APIs]

  Palette -->|drag| Canvas
  Canvas -->|mutations| Store
  Canvas -->|SSE connect| SSE
  Store -->|save/load| API
```
