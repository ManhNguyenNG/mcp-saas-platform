import { describe, it, expect, beforeEach } from 'vitest';
import { useViewportStore } from '../src/store/viewportStore';
import type { NodeModel } from '../src/types/workflow';

function resetViewport() {
  useViewportStore.setState({ scale: 1, minScale: 0.25, maxScale: 4, offsetX: 0, offsetY: 0, width: 800, height: 600 });
}

describe('viewportStore', () => {
  beforeEach(() => resetViewport());

  it('pans by delta', () => {
    const S = useViewportStore.getState();
    S.panBy(10, -5);
    const st = useViewportStore.getState();
    expect(st.offsetX).toBe(10);
    expect(st.offsetY).toBe(-5);
  });

  it('clamps scale and zooms at point', () => {
    const S = useViewportStore.getState();
    S.setScale(10);
    expect(useViewportStore.getState().scale).toBe(4);
    S.zoomAt(100, 100, 0.1); // zoom out
    expect(useViewportStore.getState().scale).toBeLessThan(4);
  });

  it('fits nodes to view with padding', () => {
    const nodes: NodeModel[] = [
      { id: 'a', type: 'x', name: 'A', x: 0, y: 0, z: 0, ports: [] },
      { id: 'b', type: 'x', name: 'B', x: 400, y: 300, z: 0, ports: [] },
    ];
    useViewportStore.getState().fitToView(nodes, 50);
    const st = useViewportStore.getState();
    expect(st.scale).toBeGreaterThan(0.25);
    expect(st.offsetX).toBeTypeOf('number');
    expect(st.offsetY).toBeTypeOf('number');
  });
});
