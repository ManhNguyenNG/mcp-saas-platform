# Visual Workflow Canvas (Sub-feature 1.1)

## Overview
Frontend drag-and-drop canvas to author MCP workflows: add/move/delete nodes and edges, pan/zoom, grid snapping, keyboard navigation, accessible UI.

## Scope
- Frontend-only; offline-friendly authoring
- Integrations: palette (1.2), validation (1.3), save/load (1.4)

## Dependencies
- React + TypeScript, Zustand, canvas/graph libs, testing-library

## Traceability
- Requirements: R1 (canvas ops), R2 (navigation), R3 (palette view), R4 (model sync), R5 (accessibility)

## Testing
- Unit: reducers/commands
- Integration: drag/drop/connect; pan/zoom
- Accessibility: ARIA; keyboard-only authoring
- Performance: 200 nodes / 400 edges @ 60 FPS target

## Status
- Planning complete; proceed per `tasks.md`
