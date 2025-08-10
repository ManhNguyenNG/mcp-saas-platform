# Design Document

## Overview
Enable browser access to the Workflow Builder UI via a Vite dev server with hot reload, `index.html` bootstrap, React entrypoint, API proxy to the backend, and backend CORS configuration for development.

## Architecture
- Frontend
  - Vite dev server on port 5173
  - `index.html` with root element `#root`
  - React entry `src/main.tsx` rendering `App`
  - Vite proxy: `/api` → backend (default `http://localhost:8000`)
- Backend
  - CORS middleware to allow `http://localhost:5173` (configurable by env)

## Components
- `index.html`: HTML skeleton
- `src/main.tsx`: React entry file mounting `App`
- `vite.config.ts`: proxy configuration using env `VITE_BACKEND_URL` (fallback `http://localhost:8000`)
- Backend CORS: FastAPI `CORSMiddleware` with allowed origins from env `FRONTEND_ORIGIN` (default `http://localhost:5173`)

## Error Handling
- If backend unreachable, proxy returns errors surfaced via fetch; UI to show toasts
- CORS misconfiguration → document troubleshooting in README

## Commands
- Frontend: `npm run dev` (port 5173)
- Backend: `uvicorn app.core.app:app --reload --port 8000`

## Diagram
```mermaid
flowchart LR
  Browser --> Vite[Vite Dev Server :5173]
  Vite -->|/api/* proxy| Backend[FastAPI :8000]
```

## Testing Strategy
- Manual: verify `http://localhost:5173` renders and calls `/api/*` without CORS errors
- Automated: smoke test for `index.html` presence not required in unit tests (dev workflow)
