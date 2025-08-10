import React from 'react';
import { describe, it, expect } from 'vitest';
import { render, screen, fireEvent } from '@testing-library/react';
import GraphLayer from '../src/components/GraphLayer';
import { useWorkflowStore } from '../src/store/workflowStore';
import type { NodeModel } from '../src/types/workflow';

function reset() {
  useWorkflowStore.setState({
    model: {
      id: 'wf',
      version: '0.0.1',
      nodes: [
        { id: 'a', type: 'x', name: 'A', x: 0, y: 0, z: 0, ports: [{ id: 'o1', label: 'o1', dataType: 'text', direction: 'out' }] },
        { id: 'b', type: 'x', name: 'B', x: 100, y: 0, z: 0, ports: [{ id: 'i1', label: 'i1', dataType: 'text', direction: 'in' }] },
      ],
      edges: [],
    },
    history: [],
    future: [],
    gridStep: 10,
    selectedNodeIds: [],
  } as any);
}

describe('Connect flow', () => {
  it('creates edge on begin from out and complete on in', () => {
    reset();
    render(<div style={{ position: 'relative', width: 400, height: 200 }}><GraphLayer /></div>);
    const outPort = screen.getByRole('button', { name: /Port out of A/i });
    const inPort = screen.getByRole('button', { name: /Port in of B/i });
    fireEvent.mouseDown(outPort, { clientX: 0, clientY: 0 });
    fireEvent.mouseUp(inPort, { clientX: 0, clientY: 0 });
    const edges = useWorkflowStore.getState().getEdges();
    expect(edges.length).toBe(1);
    expect(edges[0].sourceNodeId).toBe('a');
    expect(edges[0].targetNodeId).toBe('b');
  });
});
