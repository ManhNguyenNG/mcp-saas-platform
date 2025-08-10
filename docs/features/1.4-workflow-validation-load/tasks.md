# Implementation Plan

- [✅] 1. Define validation and persistence contracts (Covers R1)
  - ValidationReport, error taxonomy, repository interfaces
  - Definition of Done: Contracts documented; examples; lint clean
  - Tests Required: Unit tests for schema validation
  - Completed: Schemas in `app/schemas/workflow.py` (WorkflowModel, ValidationReport, taxonomy); tests added (`tests/test_workflow_schemas.py`); backend tests passing (29)

- [✅] 2. Implement full-graph validation (Covers R1)
  - Node config and connectivity rules; checksum computation
  - Definition of Done: Deterministic results; invalid cases flagged precisely
  - Tests Required: Positive/negative suites; large graph case
  - Completed: `validate_workflow` + `compute_workflow_checksum` in `app/services/graph_validation.py`; tests added (`tests/test_graph_validation.py`); backend tests passing (32)

- [✅] 3. Implement save with versioning (Covers R2)
  - Optimistic concurrency; history tracking
  - Definition of Done: Version increments; conflict path returns 409 with latest ref
  - Tests Required: Concurrency tests; history queries
  - Completed: In-memory repo with versioning `app/services/workflow_repo.py`; tests added (`tests/test_workflow_repo.py`); backend tests passing (35)

- [✅] 4. Implement load and migration (Covers R3)
  - N-1 migrations; migration errors with actionable messages
  - Definition of Done: Old schema loads migrate; tests green
  - Tests Required: Migration unit/integration tests
  - Completed: `WorkflowMigrator` in `app/services/workflow_migration.py` (pass-through, N-1 migrate, reject older); tests added (`tests/test_workflow_migration.py`); backend tests passing (38)

- [✅] 5. Implement import/export with integrity (Covers R4)
  - JSON format with schema version and checksum
  - Definition of Done: Export/import round-trip preserves model; integrity enforced
  - Tests Required: Round-trip tests; invalid checksum rejection
  - Completed: `export_workflow`/`import_workflow` in `app/services/import_export.py` using checksum (includes id/version/nodes/edges); tests added (`tests/test_import_export.py`); backend tests passing (40)

- [ ] 6. Security and audit (Covers R5)
  - AuthZ checks; audit records on create/update/delete
  - Definition of Done: Audit entries present; scope enforcement verified
  - Tests Required: AuthZ and audit integration tests
  - Code Review: Security review by senior

- [ ] 7. Observability and performance
  - Metrics; P95 targets; logs
  - Definition of Done: P95 save<400ms, load<300ms; dashboards configured
  - Tests Required: Performance tests; metrics assertions
  - Code Review: Ops review
