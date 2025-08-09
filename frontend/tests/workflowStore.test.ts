import { describe, it, expect, beforeEach } from 'vitest';
import { useWorkflowStore } from '../src/store/workflowStore';
import type { NodeModel, EdgeModel } from '../src/types/workflow';

function resetStore() {
  const { setGridStep } = useWorkflowStore.getState();
  useWorkflowStore.setState({ model: { id: 'draft', version: '0.0.1', nodes: [], edges: [] }, history: [], future: [] });
  setGridStep(10);
}

describe('workflowStore', () => {
  beforeEach(() => resetStore());

  it('adds a node with snapping', () => {
    const node: NodeModel = { id: 'n1', type: 'x', name: 'N1', x: 7, y: 14, z: 0, ports: [] };
    useWorkflowStore.getState().addNode(node);
    const state = useWorkflowStore.getState();
    const n = state.model.nodes.find((nn) => nn.id === 'n1')!;
    expect(n.x).toBe(10);
    expect(n.y).toBe(10);
    expect(state.history.length).toBe(1);
  });

  it('moves a node with snapping', () => {
    const S = useWorkflowStore.getState();
    S.addNode({ id: 'n1', type: 'x', name: 'N1', x: 0, y: 0, z: 0, ports: [] });
    S.moveNode('n1', 13, 26);
    const n = useWorkflowStore.getState().model.nodes[0];
    expect(n.x).toBe(10);
    expect(n.y).toBe(30);
  });

  it('removes node and its edges', () => {
    const S = useWorkflowStore.getState();
    S.addNode({ id: 'a', type: 'x', name: 'A', x: 0, y: 0, z: 0, ports: [] });
    S.addNode({ id: 'b', type: 'x', name: 'B', x: 0, y: 0, z: 0, ports: [] });
    const e: EdgeModel = { id: 'e1', sourceNodeId: 'a', sourcePortId: 'p1', targetNodeId: 'b', targetPortId: 'p2' };
    S.addEdge(e);
    S.removeNode('a');
    const st = useWorkflowStore.getState();
    expect(st.model.nodes.find((n) => n.id === 'a')).toBeUndefined();
    expect(st.model.edges.length).toBe(0);
  });

  it('undo/redo works', () => {
    const S = useWorkflowStore.getState();
    S.addNode({ id: 'n1', type: 'x', name: 'N1', x: 0, y: 0, z: 0, ports: [] });
    S.addNode({ id: 'n2', type: 'x', name: 'N2', x: 0, y: 0, z: 0, ports: [] });
    expect(useWorkflowStore.getState().model.nodes.length).toBe(2);
    S.undo();
    expect(useWorkflowStore.getState().model.nodes.length).toBe(1);
    S.redo();
    expect(useWorkflowStore.getState().model.nodes.length).toBe(2);
  });
});
