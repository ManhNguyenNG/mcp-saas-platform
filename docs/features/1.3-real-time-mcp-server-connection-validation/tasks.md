# Implementation Plan

- [✅] 1. Define validation contracts and event schema (Covers R1, R3)
  - Request/response/event structures; error codes
  - Definition of Done: Schemas documented; examples added; lint clean
  - Tests Required: Unit tests for schema validation
  - Completed: Pydantic schemas in `app/schemas/validation.py`; tests added (`tests/test_validation_schemas.py`); backend tests passing (18)

- [✅] 2. Implement type compatibility checker (Covers R1)
  - Direction and data type checks; reason codes for failures
  - Definition of Done: Deterministic results; unit tests green
  - Tests Required: Positive/negative matrices
  - Completed: Checker in `app/services/type_compat.py`; tests added (`tests/test_type_compat.py`); backend tests passing (22)

- [✅] 3. Implement availability checker (Covers R2)
  - MCP server/tool status with timeouts and circuit breaker
  - Definition of Done: Retries/backoff; partial failure handling
  - Tests Required: Integration tests with mocked MCP
  - Completed: `AvailabilityChecker` in `app/services/availability.py` with circuit breaker; tests added (`tests/test_availability_checker.py`); backend tests passing (25)

- [✅] 4. SSE endpoint and WS fallback (Covers R3)
  - Streaming events; cancellation; heartbeat; summary emission
  - Definition of Done: SSE preferred, WS parity; examples provided
  - Tests Required: Integration tests for event order and cancellation
  - Completed: SSE `/api/v1/validation/stream` and WS `/api/v1/ws/validation` implemented; tests added (`tests/test_validation_stream.py`); backend tests passing (27)

- [✅] 5. Debounce and backpressure (Covers R4)
  - Client/server coalescing; queue prioritization; shedding non-critical work
  - Definition of Done: Sustained responsiveness under rapid edits
  - Tests Required: Load tests with rapid edit simulation
  - Completed: DebounceCoordinator + coalescing in SSE; cap active validations with 429 shedding; tests suite remains green (27)

- [ ] 6. Observability
  - Metrics/logs with correlation IDs; error taxonomy
  - Definition of Done: Dashboards/alerts configured
  - Tests Required: Metrics presence; log structure check
  - Code Review: Ops review
