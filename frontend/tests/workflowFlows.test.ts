import { describe, it, expect, beforeEach } from 'vitest';
import { useWorkflowStore } from '../src/store/workflowStore';
import type { NodeModel, PortModel } from '../src/types/workflow';

function reset() {
  useWorkflowStore.setState({
    model: { id: 'draft', version: '0.0.1', nodes: [], edges: [] },
    history: [],
    future: [],
    gridStep: 10,
    selectedNodeIds: [],
  } as any);
}

function mkPorts(): { out: PortModel; in: PortModel; badIn: PortModel } {
  return {
    out: { id: 'o1', label: 'out', dataType: 'text', direction: 'out' },
    in: { id: 'i1', label: 'in', dataType: 'text', direction: 'in' },
    badIn: { id: 'i2', label: 'in', dataType: 'json', direction: 'in' },
  };
}

describe('workflow flows', () => {
  beforeEach(() => reset());

  it('validates connections by direction and type', () => {
    const ports = mkPorts();
    const a: NodeModel = { id: 'a', type: 'x', name: 'A', x: 0, y: 0, z: 0, ports: [ports.out] };
    const b: NodeModel = { id: 'b', type: 'x', name: 'B', x: 100, y: 100, z: 0, ports: [ports.in, ports.badIn] };
    const S = useWorkflowStore.getState();
    S.addNode(a);
    S.addNode(b);

    expect(S.canConnect('a', 'o1', 'b', 'i1')).toBe(true);
    expect(S.canConnect('a', 'o1', 'b', 'i2')).toBe(false);
    expect(S.connectPorts('a', 'o1', 'b', 'i1')).toBe(true);
    // duplicate should be rejected
    expect(S.connectPorts('a', 'o1', 'b', 'i1')).toBe(false);
  });

  it('marquee selects nodes in rectangle', () => {
    const ports = mkPorts();
    const S = useWorkflowStore.getState();
    S.addNode({ id: 'a', type: 'x', name: 'A', x: 0, y: 0, z: 0, ports: [ports.out] });
    S.addNode({ id: 'b', type: 'x', name: 'B', x: 50, y: 50, z: 0, ports: [ports.in] });
    S.addNode({ id: 'c', type: 'x', name: 'C', x: 200, y: 200, z: 0, ports: [ports.in] });

    S.marqueeSelect(0, 0, 100, 100);
    const st = useWorkflowStore.getState();
    expect(new Set(st.selectedNodeIds)).toEqual(new Set(['a', 'b']));
  });

  it('moves and deletes selected nodes', () => {
    const ports = mkPorts();
    const S = useWorkflowStore.getState();
    S.addNode({ id: 'a', type: 'x', name: 'A', x: 0, y: 0, z: 0, ports: [ports.out] });
    S.addNode({ id: 'b', type: 'x', name: 'B', x: 50, y: 50, z: 0, ports: [ports.in] });
    S.selectNodes(['a', 'b']);
    S.moveSelectedBy(15, 25);
    let st = useWorkflowStore.getState();
    const a = st.model.nodes.find((n) => n.id === 'a')!;
    const b = st.model.nodes.find((n) => n.id === 'b')!;
    expect(a.x).toBe(20); // snapped from 0+15 -> 20
    expect(b.y).toBe(80); // snapped from 50+25 -> 80

    S.deleteSelected();
    st = useWorkflowStore.getState();
    expect(st.model.nodes.length).toBe(0);
    expect(st.selectedNodeIds.length).toBe(0);
  });
});
