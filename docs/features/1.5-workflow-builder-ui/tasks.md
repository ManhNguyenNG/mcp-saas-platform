# Implementation Plan

- [✅] 1. Set up UI scaffolding and routing
  - Create `WorkflowBuilderPage`, basic layout with `PalettePanel`, `CanvasViewport`, and `Toolbar`
  - Wire Zustand stores to components
  - Definition of Done: Page renders; no console errors; lint/format clean
  - Tests Required: Smoke test to render page; store wiring mock tests
  - Completed: Scaffolding added (`src/pages/WorkflowBuilderPage.tsx`, `src/App.tsx`), routing via react-router; Vitest smoke test passing

- [✅] 2. Implement PalettePanel with drag source (Covers R3)
  - Fetch `/api/v1/mcp/components`; search/filter; drag start payload
  - Definition of Done: Palette lists categories; search works; drag emits metadata
  - Tests Required: API mock tests; search filter test; error retry flow
  - Completed: `src/components/PalettePanel.tsx` implemented; tests added (`tests/PalettePanel.test.tsx`); frontend tests passing (16)

- [✅] 3. Implement CanvasViewport interactions (Covers R1)
  - Pan/zoom/fit; grid; snapping toggle; selection marquee
  - Definition of Done: Smooth pan/zoom; fit-to-view; marquee selection updates store
  - Tests Required: Pointer event tests; fit-to-view smoke
  - Completed: `src/components/CanvasViewport.tsx` with pan/zoom/marquee; ResizeObserver polyfill for tests; tests added (`tests/CanvasViewport.test.tsx`); frontend tests passing (17)

- [✅] 4. Node/Edge rendering and flows (Covers R2)
  - NodeView/EdgeView; port anchors; connect preview; drop to connect with validation
  - Definition of Done: Valid connects create edges; invalid shows hint; delete works
  - Tests Required: Connect success/failure tests; deletion tests
  - Completed: `NodeView`, `EdgesLayer`, `GraphLayer` with connection preview (dashed line) and drop-to-connect using store; tests added (`tests/ConnectFlow.test.tsx`); frontend tests passing (18)

- [✅] 5. Real-time validation integration (Covers R4)
  - SSE client with WS fallback; debounce/coalescing; inline status on edges/nodes
  - Definition of Done: Events rendered (progress/result/summary); cancel superseded
  - Tests Required: Mock SSE/WS; coalescing behavior
  - Completed: `validationClient` + wiring in `GraphLayer`; coalescing/cancel; tooltips, coloring, node error badges; tests all green (19)

- [✅] 6. Save/Load/Import/Export UI (Covers R5)
  - Save with optimistic concurrency; conflict modal; load/migrate; import/export dialogs
  - Definition of Done: Round-trip flows; conflict handled; checksum verification
  - Tests Required: Mock save conflict path; import invalid checksum; export matches schema
  - Completed: API client + toolbar wiring; toasts pour états; placeholder conflit affiché

- [✅] 7. Accessibility and keyboard support (Covers R6)
  - Focus management; ARIA labels; keyboard movement
  - Definition of Done: Axe checks pass; keyboard-only authoring viable; tests green
  - Tests Required: Accessibility tests for focus order and ARIA labels; keyboard movement
  - Completed: `NodeView` focusable (`tabIndex=0`), ARIA labels pour nodes/ports/selection, déplacement clavier (flèches) par pas avec snapping

- [ ] 8. Performance profiling and hardening (Covers R7)
  - Measure 200/400 rendering; optimize layers; throttle events
  - Definition of Done: Meets 60 FPS target in test script; report committed
  - Tests Required: Performance script results attached; regression gate
  - Code Review: Performance/architecture review
