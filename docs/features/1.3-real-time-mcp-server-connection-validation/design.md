# Design Document

## Overview
Provides immediate validation of proposed connections and node/tool availability with real-time feedback via SSE (preferred) and WS fallback.

## Architecture
- Validation pipeline:
  1) Port type & direction compatibility
  2) Tool and server availability (MCP)
- Streaming controller:
  - SSE endpoint `/api/v1/validation/stream` (query includes draft change)
  - WebSocket channel fallback `/ws/validation`
- Debounce and backpressure in both client and server

### Flow: Edge validation
```mermaid
sequenceDiagram
  participant U as User
  participant F as Frontend
  participant V as Validation API
  participant MCP as MCP Server

  U->>F: Connect ports
  F->>V: Request validation (SSE open)
  V-->>F: Event: type_compatibility: ok/err
  V->>MCP: Check tool/server
  MCP-->>V: result
  V-->>F: Event: availability: ok/err
  V-->>F: Event: summary and close
```

## Data Models
- ValidationRequest: `{ edge: { sourceNodeId, sourcePortId, targetNodeId, targetPortId }, workflowVersion }`
- ValidationEvent: `{ type: 'progress'|'result'|'summary', code?, message?, nodeId?, edgeId?, details? }`
- AvailabilityCheck: `{ serverId, toolId, status, reason? }`

## Endpoints
- SSE: GET `/api/v1/validation/stream?edge=...&workflowVersion=...`
- WS: `/ws/validation` messages mirror SSE payloads

## Debounce & Backpressure
- Client: coalesce rapid edits before opening streams
- Server: queue with priority for latest edge; cancel superseded jobs

## Error Handling
- Timeouts on MCP checks; circuit breaking after repeated failures
- SSE heartbeat to detect broken connections; graceful cancellation
- Standard error envelope for WS fallback

## Testing Strategy
- Unit: type checker, availability checker
- Integration: SSE events ordering, cancellation
- Resilience: circuit breaker/backoff behavior with flaky MCP
- Performance: first feedback <= 150ms P95
