import { describe, it, expect, vi, beforeEach } from 'vitest';
import { startValidation } from '../src/services/validationClient';

class MockEventSource {
  url: string;
  onerror: any;
  listeners: Record<string, Function[]> = {};
  constructor(url: string) {
    this.url = url;
    ;(globalThis as any).__lastES = this;
  }
  addEventListener(type: string, cb: any) {
    (this.listeners[type] ||= []).push(cb);
  }
  emit(type: string, data: any) {
    for (const cb of this.listeners[type] || []) cb({ data: JSON.stringify(data) });
  }
  close() {}
}

describe('validationClient', () => {
  beforeEach(() => {
    vi.restoreAllMocks();
  });
  it('invokes handlers on SSE events', async () => {
    (globalThis as any).EventSource = MockEventSource as any;
    const progress = vi.fn();
    const result = vi.fn();
    const summary = vi.fn();
    const { cancel } = startValidation(
      { sourceNodeId: 'a', sourcePortId: 'o1', targetNodeId: 'b', targetPortId: 'i1', workflowVersion: '1.0.0' },
      { onProgress: progress, onResult: result, onSummary: summary }
    );
    const es = (globalThis as any).__lastES as MockEventSource;
    es.emit('progress', {});
    es.emit('result', { code: 'OK', message: 'ok' });
    es.emit('summary', { details: { ok: true } });
    expect(progress).toHaveBeenCalled();
    expect(result).toHaveBeenCalledWith('OK', 'ok');
    expect(summary).toHaveBeenCalledWith(true);
    cancel();
  });
});
