# Design Document

## Overview
The Visual Workflow Canvas provides a drag-and-drop graph editor to author MCP workflows. It focuses on client-side authoring with an in-memory graph model, decoupled from backend availability. Other sub-features validate and persist the model.

## Architecture
- Frontend-only core with integration points:
  - Palette source (reads from backend palette API of sub-feature 1.2)
  - Real-time edge validation stream (sub-feature 1.3)
  - Full validation and persistence (sub-feature 1.4)
- State management: Zustand store for `WorkflowModel` + undo/redo history
- Rendering: performant canvas with virtualization where possible
- Accessibility: keyboard navigation, ARIA roles and labels

### Sequence (Node creation)
```mermaid
sequenceDiagram
  participant U as User
  participant C as Canvas
  participant S as Store
  participant P as Palette

  U->>P: Drag component
  U->>C: Drop on canvas
  C->>S: dispatch(addNode(component, position))
  S-->>C: state updated
  C-->>U: node rendered at position
```

## Components & Interfaces
- CanvasViewport: pan/zoom, grid, selection marquee
- NodeView: renders node body, icon, ports (input/output)
- EdgeView: interactive connectors with routing and hit-testing
- PalettePanel: categorized list with search
- Minimap (optional scope): overview of graph
- KeyboardController: focus and movement handlers

## Data Models (frontend)
```ts
export type PortDirection = 'in' | 'out';
export interface PortModel { id: string; label: string; dataType: string; direction: PortDirection; }
export interface NodeModel { id: string; type: string; name: string; x: number; y: number; z: number; ports: PortModel[]; configRequired?: boolean; }
export interface EdgeModel { id: string; sourceNodeId: string; sourcePortId: string; targetNodeId: string; targetPortId: string; }
export interface WorkflowModel { id: string; version: string; nodes: NodeModel[]; edges: EdgeModel[]; metadata?: Record<string, unknown>; }
```

## Behaviors
- Typed connections: only `out` to compatible `in` (`dataType` match or coercion rule from sub-feature 1.3)
- Undo/Redo: command pattern around state changes
- Grid snapping: configurable step
- Fit-to-view: computes bounding box with padding

## Error Handling
- Invalid connection attempts: prevent and show hint, non-blocking
- Palette fetch failure: show retry/refresh, canvas functional offline
- Safety bounds: min/max zoom, drag boundaries

## Performance
- Target: 60 FPS with up to 200 nodes / 400 edges
- Strategies: memoized selectors, throttled pointer events, async edge routing, requestAnimationFrame

## Accessibility
- Focus order: palette -> canvas -> node -> ports -> actions
- Keyboard movement with snapping
- ARIA labels for node name, status, connection count

## Testing Strategy
- Unit: reducers/commands (add/move/remove node/edge, undo/redo)
- Integration: drag from palette, create connections, pan/zoom
- Accessibility: keyboard navigation paths and ARIA attributes
- Performance: scripted test to render 200/400 graph and measure frame budget
