# Requirements Document

## Introduction
This feature delivers the React TypeScript user interface for the Visual Workflow Builder. It renders the canvas, nodes/edges, palette, and toolbars, integrates with real-time validation (SSE/WS), and with save/load/import/export. It builds on backend features 1.2, 1.3, and 1.4.

## Requirements

### R1. Canvas Rendering and Interaction
**User Story:** As a workflow author, I want a smooth visual canvas so that I can build workflows effectively.

#### Acceptance Criteria
1. WHEN the page loads THEN the system SHALL render the canvas with pan/zoom and fit-to-view.
2. WHEN the user drags on empty space THEN the system SHALL pan the viewport with inertia disabled.
3. WHEN the user zooms (wheel/pinch) THEN the system SHALL zoom centered on the pointer within min/max bounds.
4. WHEN the user toggles grid snapping THEN the system SHALL apply snapping to node movement.

### R2. Nodes and Edges UI Flows
**User Story:** As a workflow author, I want to add and connect nodes so that I can create data flows.

#### Acceptance Criteria
1. WHEN the user drags a component from the palette onto the canvas THEN the system SHALL create a node at the drop location with an initial selected state.
2. WHEN the user drags from an output port to an input port THEN the system SHALL preview a connector and on drop SHALL create an edge if compatible.
3. IF a connection is incompatible THEN the system SHALL show a non-blocking hint and SHALL not create the edge.
4. WHEN the user selects multiple nodes THEN the system SHALL move them as a group with snapping.
5. WHEN the user presses Delete on a selected node or edge THEN the system SHALL remove it.

### R3. Palette Integration
**User Story:** As a workflow author, I want a searchable palette so that I can find MCP components quickly.

#### Acceptance Criteria
1. WHEN the palette opens THEN the system SHALL load categories and components from `/api/v1/mcp/components`.
2. IF the request fails THEN the system SHALL display a retry control without blocking canvas usage.
3. WHEN the user searches THEN the system SHALL filter the component list by name and description.

### R4. Real-Time Validation Feedback
**User Story:** As a workflow author, I want immediate validation feedback so that I can correct issues as I build.

#### Acceptance Criteria
1. WHEN the user attempts to connect ports THEN the system SHALL call `/api/v1/validation/stream` and display progress/result/summary as inline edge status.
2. IF SSE is not available THEN the system SHALL fall back to `/api/v1/ws/validation` with equivalent semantics.
3. WHEN a validation indicates unavailability or type mismatch THEN the system SHALL display a visible status on the edge or node with a tooltip explaining the reason.

### R5. Save/Load/Import/Export UI
**User Story:** As a workflow author, I want to persist and share workflows so that I can continue work later and collaborate.

#### Acceptance Criteria
1. WHEN the user clicks Save THEN the system SHALL validate the graph and, if valid, SHALL save with optimistic concurrency and display the new version.
2. IF a version conflict occurs THEN the system SHALL present a non-blocking dialog showing the latest version and SHALL offer to reload.
3. WHEN the user loads a workflow THEN the system SHALL migrate the model if needed and display it on the canvas.
4. WHEN the user exports THEN the system SHALL download a JSON payload with schemaVersion and checksum.
5. WHEN the user imports a JSON payload THEN the system SHALL verify the checksum before rendering.

### R6. Accessibility and Keyboard
**User Story:** As an accessibility-focused user, I want keyboard navigation and labels so that I can operate the builder without a mouse.

#### Acceptance Criteria
1. WHEN navigating via keyboard THEN the system SHALL allow focusing canvas, nodes, ports, and action controls.
2. WHEN arrow keys are used on a focused node THEN the system SHALL move it by a fixed step honoring snapping.
3. WHEN a screen reader is active THEN the system SHALL expose ARIA labels for node name, status, and connection count.

### R7. Performance and Resilience
**User Story:** As a user, I want a responsive UI so that I can work with large graphs.

#### Acceptance Criteria
1. WHEN rendering 200 nodes and 400 edges THEN the system SHALL maintain interactive performance (60 FPS target) during pan/zoom.
2. IF backend calls fail THEN the system SHALL surface non-blocking toasts and remain usable.
3. WHEN rapid edits occur THEN the system SHALL debounce validation triggers and coalesce requests.
