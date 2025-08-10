import React from 'react';
import { describe, it, expect, vi } from 'vitest';
import { render, screen, fireEvent } from '@testing-library/react';
import CanvasViewport from '../src/components/CanvasViewport';
import { useViewportStore } from '../src/store/viewportStore';
import { useWorkflowStore } from '../src/store/workflowStore';

// Helpers to reset stores
function resetViewport() {
  useViewportStore.setState({ scale: 1, minScale: 0.25, maxScale: 4, offsetX: 0, offsetY: 0, width: 800, height: 600 });
}
function resetWorkflow() {
  useWorkflowStore.setState({ model: { id: 'wf', version: '0.0.1', nodes: [], edges: [] }, history: [], future: [], gridStep: 10, selectedNodeIds: [] } as any);
}

describe('CanvasViewport', () => {
  it('pans on drag and marquee selects on shift-drag', () => {
    resetViewport();
    resetWorkflow();
    render(<CanvasViewport />);
    const canvas = screen.getByLabelText(/canvas/i);

    // Pan: mousedown-drag without shift
    fireEvent.mouseDown(canvas, { clientX: 100, clientY: 100, button: 0 });
    fireEvent.mouseMove(canvas, { clientX: 120, clientY: 130 });
    fireEvent.mouseUp(canvas);
    const vs = useViewportStore.getState();
    expect(vs.offsetX).not.toEqual(0);
    expect(vs.offsetY).not.toEqual(0);

    // Marquee: shift mousedown-drag
    fireEvent.mouseDown(canvas, { clientX: 10, clientY: 10, button: 0, shiftKey: true });
    fireEvent.mouseMove(canvas, { clientX: 30, clientY: 40 });
    fireEvent.mouseUp(canvas);
    // No nodes present, but should not throw
    expect(screen.queryByLabelText(/selection/i)).toEqual(null);
  });
});
