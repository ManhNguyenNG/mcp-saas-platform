import { describe, it, expect, beforeEach } from 'vitest';
import { useWorkflowStore } from '../src/store/workflowStore';

function reset() {
  useWorkflowStore.setState({
    model: { id: 'draft', version: '1.2.3', nodes: [], edges: [] },
    history: [],
    future: [],
    gridStep: 10,
    selectedNodeIds: [],
  } as any);
}

describe('workflow versioning', () => {
  beforeEach(() => reset());

  it('bumps patch on node add/move/remove and edge add/remove', () => {
    const S = useWorkflowStore.getState();
    const v0 = S.getModel().version;
    S.addNode({ id: 'n1', type: 'x', name: 'N1', x: 0, y: 0, z: 0, ports: [] });
    const v1 = S.getModel().version;
    expect(v1).toBe('1.2.4');
    S.moveNode('n1', 10, 10);
    expect(S.getModel().version).toBe('1.2.5');
    S.addEdge({ id: 'e1', sourceNodeId: 'n1', sourcePortId: 'p1', targetNodeId: 'n1', targetPortId: 'p2' });
    expect(S.getModel().version).toBe('1.2.6');
    S.removeEdge('e1');
    expect(S.getModel().version).toBe('1.2.7');
    S.removeNode('n1');
    expect(S.getModel().version).toBe('1.2.8');
  });

  it('preserves version through undo/redo by restoring snapshot versions', () => {
    const S = useWorkflowStore.getState();
    S.addNode({ id: 'n1', type: 'x', name: 'N1', x: 0, y: 0, z: 0, ports: [] }); // 1.2.4
    const v_after_add = S.getModel().version;
    S.addNode({ id: 'n2', type: 'x', name: 'N2', x: 0, y: 0, z: 0, ports: [] }); // 1.2.5
    const v_after_add2 = S.getModel().version;
    expect(v_after_add2).toBe('1.2.5');
    S.undo();
    expect(S.getModel().version).toBe(v_after_add); // back to 1.2.4
    S.redo();
    expect(S.getModel().version).toBe(v_after_add2); // forward to 1.2.5
  });
});
