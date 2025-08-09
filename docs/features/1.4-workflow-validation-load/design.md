# Design Document

## Overview
Full workflow validation and persistence with versioning, migration, and import/export. Ensures integrity and auditability.

## Architecture
- Services:
  - ValidationService: end-to-end graph checks (config, connectivity)
  - WorkflowRepository: persistence with optimistic concurrency and versioning
  - MigrationService: schema upgrades N-1 -> current
  - ImportExportService: JSON with integrity hash
- APIs (FastAPI): validate, save, load, history, import, export
- Security: AuthN/AuthZ on all operations; audit trail

### Sequence: Save with validation
```mermaid
sequenceDiagram
  participant F as Frontend
  participant V as ValidationService
  participant R as WorkflowRepository
  participant A as Audit

  F->>V: Validate(workflow)
  V-->>F: Report OK
  F->>R: Save(workflow, version)
  R-->>F: Saved(version++)
  R->>A: Write audit record
```

## Data Models
- Workflow: `{ id, name, owner, createdAt, updatedAt, model: WorkflowModel, version: semver, checksum }`
- ValidationReport: `{ valid, errors: [{ code, message, nodeId?, edgeId?, path? }], warnings?: [...] }`
- VersionHistory: `{ workflowId, versions: [ { version, createdAt, author } ] }`

## Endpoints
- POST `/api/v1/workflows/validate` → `ValidationReport`
- POST `/api/v1/workflows` → save new version
- GET `/api/v1/workflows/{id}` → latest
- GET `/api/v1/workflows/{id}/versions/{version}` → specific version
- POST `/api/v1/workflows/import` → from JSON
- GET `/api/v1/workflows/{id}/export` → JSON with checksum

## Validation
- Node config completeness; required fields from component schema
- Connectivity: no dangling inputs; permitted fan-in/out rules
- Graph rules: cycles allowed or not (configurable), start/end node presence

## Migration
- Version detector; transformation steps; report on destructive changes

## Security & Audit
- Scope-based access; ownership checks; tamper-evident audit records

## Testing Strategy
- Unit: validators, repository versioning, migration steps, checksum
- Integration: API flows save/load/history/import/export
- Concurrency: conflict detection on save
- Performance: save P95 < 400ms; load P95 < 300ms
