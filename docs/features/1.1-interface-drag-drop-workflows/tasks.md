# Implementation Plan

- [✅] 1. Establish workflow model and state management (Covers R1, R4)
  - Define `WorkflowModel`, `NodeModel`, `EdgeModel`, actions, and undo/redo stack
  - Implement reducers/selectors with grid snapping support
  - Definition of Done: Store implemented; unit tests green; API documented in README; lint clean
  - Tests Required: Unit tests for add/move/remove; undo/redo; selectors
  - Completed: Frontend store with Zustand (`src/store/workflowStore.ts`), types (`src/types/workflow.ts`), Vitest suite passing (4 tests)

- [✅] 2. Implement canvas viewport interactions (Covers R2)
  - Pan/zoom with bounds; fit-to-view; throttled scroll/zoom
  - Definition of Done: Smooth interactions at 60 FPS on target dataset; integration tests pass
  - Tests Required: Integration tests for pan/zoom/fit; performance script baseline
  - Completed: Viewport store (`src/store/viewportStore.ts`) with pan/zoom/fit; tests passing (3 tests)

- [✅] 3. Node and edge creation flows (Covers R1)
  - Drag from palette to create node; connect ports to create edge with type checks
  - Delete node/edge; selection marquee; multi-select move
  - Definition of Done: All flows covered; hints on invalid connections; tests green
  - Tests Required: Integration tests for drag-create/connect/delete; edge constraints
  - Completed: Validated `connectPorts`; selection (marquee/multi-move/delete); tests passing (3 tests)

- [✅] 4. Model synchronization (Covers R4)
  - Ensure all canvas actions update the in-memory model with semantic version bump
  - Definition of Done: Deterministic updates; selectors expose latest model; tests green
  - Tests Required: Unit tests for determinism and versioning; integration for edge removal
  - Completed: Semantic patch bump on all mutations; selectors `getModel/getNodes/getEdges`; Vitest suite expanded (12 tests total)

- [ ] 5. Accessibility and keyboard support (Covers R5)
  - Focus order, keyboard movement, ARIA labels
  - Definition of Done: Axe checks pass; keyboard-only authoring viable; tests green
  - Tests Required: Accessibility tests (tab order, ARIA presence); keyboard movement
  - Code Review: Accessibility review by aUI-liaison

- [ ] 6. Performance hardening (Covers Non-Functional)
  - Memoization; event throttling; render virtualization
  - Definition of Done: 60 FPS with 200 nodes/400 edges; performance report captured
  - Tests Required: Performance script; regression assertions on frame timings
  - Code Review: Performance/architecture review
