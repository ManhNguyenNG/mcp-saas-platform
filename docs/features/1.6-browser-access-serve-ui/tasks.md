# Implementation Plan

- [✅] 1. Add frontend bootstrap files
  - Create `frontend/index.html` with `<div id="root"></div>` and `<script type="module" src="/src/main.tsx"></script>`
  - Create `frontend/src/main.tsx` to render `App`
  - Definition of Done: `npm run dev` serves the app and renders `WorkflowBuilderPage`
  - Tests Required: Manual smoke (documented); CI can build vite
  - Code Review: Verify entry wiring and document commands
  - Completed: Added `index.html` and `src/main.tsx`; tests remain green

- [✅] 2. Configure Vite dev server and proxy
  - Create `frontend/vite.config.ts` with proxy `/api` to `VITE_BACKEND_URL || http://localhost:8000`
  - Add `npm run dev` script
  - Definition of Done: Frontend requests to `/api/*` hit backend without CORS
  - Tests Required: Manual; ensure fetch calls succeed when backend is running
  - Code Review: Proxy correctness and dev DX
  - Completed: Added Vite config with React plugin and proxy; updated `package.json` scripts and devDeps; install OK; tests green

- [✅] 3. Enable backend CORS in FastAPI
  - Add `CORSMiddleware` with allowed origins from env `FRONTEND_ORIGIN` default `http://localhost:5173`
  - Definition of Done: Browser calls from dev origin succeed
  - Tests Required: Manual
  - Code Review: Security review (dev-only defaults)
  - Completed: Added `CORSMiddleware` to `app.core.app` using `FRONTEND_ORIGIN` env

- [✅] 4. Documentation
  - Update feature README with exact commands to start backend and frontend and the URL
  - Document proxy/CORS port config
  - Definition of Done: Clear, accurate instructions
  - Tests Required: Manual
  - Code Review: Docs review
  - Completed: Added README with run commands, URL, and env overrides for proxy & CORS
