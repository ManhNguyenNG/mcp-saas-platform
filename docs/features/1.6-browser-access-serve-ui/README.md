# 1.6 — Browser Access & Serve UI

This feature enables serving and accessing the Workflow Builder UI in a browser during local development.

## How to Run (Local Dev)

- Backend (FastAPI):
  ```bash
  cd backend
  uvicorn app.core.app:app --reload --port 8000
  ```
  - Health: `http://localhost:8000/health`
  - Metrics: `http://localhost:8000/metrics`

- Frontend (Vite + React):
  ```bash
  cd frontend
  npm install
  npm run dev
  ```
  - Open: `http://localhost:5173`

## Proxy & CORS

- Dev Proxy (frontend → backend):
  - The Vite dev server proxies `/api/*` to the backend.
  - Default backend URL: `http://localhost:8000`
  - Override via env: `VITE_BACKEND_URL=http://localhost:8001 npm run dev`

- Backend CORS:
  - The backend allows the frontend dev origin via CORS.
  - Default allowed origin: `http://localhost:5173`
  - Override via env when starting backend:
    ```bash
    FRONTEND_ORIGIN=http://localhost:3000 uvicorn app.core.app:app --reload --port 8000
    ```

## Troubleshooting

- CORS errors in browser console:
  - Ensure backend is running and `FRONTEND_ORIGIN` matches the frontend URL.
- 404/Network Error on `/api/...`:
  - Ensure backend is running on the expected port, or set `VITE_BACKEND_URL`.
- Vite proxy error ECONNREFUSED ::1:8000 (IPv6 localhost):
  - On some systems `localhost` resolves to IPv6 `::1` while the backend listens on IPv4 `127.0.0.1`, causing proxy connection refusal.
  - Fix options:
    - Start frontend with IPv4 backend URL: `VITE_BACKEND_URL=http://127.0.0.1:8000 npm run dev`
    - Start backend bound on all interfaces: `uvicorn app.core.app:app --reload --host 0.0.0.0 --port 8000`
    - Set Vite proxy target explicitly to `http://127.0.0.1:8000`.
- Port in use:
  - Change frontend port with `--port` (requires adjusting CORS origin accordingly), or free the port.

## Notes
- Frontend dev server: `http://localhost:5173`
- Backend default: `http://localhost:8000`
- All frontend API calls use `/api/...` and are proxied in development.
