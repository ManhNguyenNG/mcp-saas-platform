# Requirements Document

## Introduction
This feature enables running and accessing the Workflow Builder UI in the browser in local development, with proper app bootstrapping, dev server, API proxy to the backend, and essential CORS configuration. It should provide simple, documented commands to start both frontend and backend and reach the app at a predictable URL.

## Requirements

### R1. Frontend App Bootstrapping
**User Story:** As a developer, I want the frontend to have a proper entry point so that I can render the application in a browser.

#### Acceptance Criteria
1. WHEN the frontend starts THEN the system SHALL serve an `index.html` that loads the React app bundle.
2. WHEN the app starts THEN the system SHALL mount the app to a root DOM node and render the `App` routes.

### R2. Dev Server and Commands
**User Story:** As a developer, I want a dev server with hot reload so that I can iterate quickly.

#### Acceptance Criteria
1. WHEN I run a single command THEN the system SHALL start a dev server (e.g., Vite) on a well-known port (e.g., 5173).
2. WHEN I change frontend code THEN the system SHALL hot reload in the browser.

### R3. API Proxy to Backend
**User Story:** As a developer, I want the frontend to call backend APIs without CORS issues so that development is frictionless.

#### Acceptance Criteria
1. WHEN the frontend calls `/api/*` THEN the dev server SHALL proxy to the backend base URL (configurable, default `http://localhost:8000`).
2. WHEN the backend is not running THEN the proxy SHALL return helpful errors (not silent failures).

### R4. Backend CORS
**User Story:** As a developer, I want the backend to allow requests from the frontend dev origin so that I can test the app in a browser.

#### Acceptance Criteria
1. WHEN the frontend origin is `http://localhost:5173` THEN the backend SHALL allow CORS for that origin.
2. WHEN other origins are used in development THEN the allowed origins SHALL be configurable via environment variables.

### R5. Documentation and DX
**User Story:** As a developer, I want clear documentation so that I can start the system quickly.

#### Acceptance Criteria
1. WHEN I read the feature README THEN the system SHALL document exact commands to start frontend and backend.
2. WHEN I read the README THEN the system SHALL document the URL to open (e.g., `http://localhost:5173`).
3. WHEN I read the README THEN the system SHALL document how to change proxy/cors ports.
