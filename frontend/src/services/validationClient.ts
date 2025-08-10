export type ValidationHandlers = {
  onProgress?: (msg: string) => void;
  onResult?: (code: string, message?: string) => void;
  onSummary?: (ok: boolean) => void;
};

export type ValidationParams = {
  sourceNodeId: string;
  sourcePortId: string;
  targetNodeId: string;
  targetPortId: string;
  workflowVersion: string;
  srcType?: string;
  dstType?: string;
  serverId?: string;
  toolId?: string;
};

export function startValidation(params: ValidationParams, handlers: ValidationHandlers) {
  const qs = new URLSearchParams({
    sourceNodeId: params.sourceNodeId,
    sourcePortId: params.sourcePortId,
    targetNodeId: params.targetNodeId,
    targetPortId: params.targetPortId,
    workflowVersion: params.workflowVersion,
  });
  if (params.srcType) qs.set('srcType', params.srcType);
  if (params.dstType) qs.set('dstType', params.dstType);
  if (params.serverId) qs.set('serverId', params.serverId);
  if (params.toolId) qs.set('toolId', params.toolId);

  let closed = false;
  let es: EventSource | null = null;
  let ws: WebSocket | null = null;

  function cancel() {
    closed = true;
    if (es) es.close();
    if (ws) ws.close();
  }

  try {
    if (typeof window !== 'undefined' && 'EventSource' in window) {
      es = new EventSource(`/api/v1/validation/stream?${qs.toString()}`);
      es.addEventListener('progress', () => handlers.onProgress?.('progress'));
      es.addEventListener('result', (ev: MessageEvent) => {
        try {
          const data = JSON.parse((ev as any).data || '{}');
          handlers.onResult?.(data.code || 'UNKNOWN', data.message);
        } catch {}
      });
      es.addEventListener('summary', (ev: MessageEvent) => {
        try {
          const data = JSON.parse((ev as any).data || '{}');
          handlers.onSummary?.(!!(data.details && data.details.ok));
        } catch {
          handlers.onSummary?.(false);
        }
        cancel();
      });
      es.onerror = () => {
        cancel();
      };
      return { cancel };
    }
  } catch {
    // ignore
  }

  // Fallback WS if available
  try {
    if (typeof window !== 'undefined' && 'WebSocket' in window) {
      ws = new WebSocket(`${location.protocol === 'https:' ? 'wss' : 'ws'}://${location.host}/api/v1/ws/validation`);
      ws.onopen = () => {
        ws?.send(
          JSON.stringify({
            edge: {
              sourceNodeId: params.sourceNodeId,
              sourcePortId: params.sourcePortId,
              targetNodeId: params.targetNodeId,
              targetPortId: params.targetPortId,
            },
            workflowVersion: params.workflowVersion,
          })
        );
      };
      ws.onmessage = (ev) => {
        try {
          const data = JSON.parse(ev.data || '{}');
          if (data.type === 'progress') handlers.onProgress?.('progress');
          if (data.type === 'result') handlers.onResult?.(data.code || 'UNKNOWN', data.message);
          if (data.type === 'summary') {
            handlers.onSummary?.(!!(data.details && data.details.ok));
            cancel();
          }
        } catch {}
      };
      ws.onerror = () => cancel();
      return { cancel };
    }
  } catch {
    // ignore
  }

  // If no transport, no-op
  setTimeout(() => handlers.onSummary?.(false), 0);
  return { cancel };
}
