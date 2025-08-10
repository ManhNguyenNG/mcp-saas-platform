import React from 'react';
import type { NodeModel, PortModel } from '../types/workflow';
import { useWorkflowStore } from '../store/workflowStore';
import { useConnection } from '../context/ConnectionContext';

const NODE_WIDTH = 140;
const NODE_HEIGHT = 64;

export function getPortAnchor(node: NodeModel, portId: string, direction: 'in' | 'out') {
  const x = node.x + (direction === 'in' ? 0 : NODE_WIDTH);
  const y = node.y + NODE_HEIGHT / 2;
  return { x, y };
}

export default function NodeView({ node, hasError }: { node: NodeModel; hasError?: boolean }) {
  const selectedIds = useWorkflowStore((s) => s.selectedNodeIds);
  const selectNodes = useWorkflowStore((s) => s.selectNodes);
  const moveNode = useWorkflowStore((s) => s.moveNode);
  const gridStep = useWorkflowStore((s) => s.gridStep);
  const { state, begin, updatePointer, tryComplete, cancel } = useConnection();

  const selected = selectedIds.includes(node.id);
  const inPort: PortModel | undefined = node.ports.find((p) => p.direction === 'in');
  const outPort: PortModel | undefined = node.ports.find((p) => p.direction === 'out');

  function onKeyDown(e: React.KeyboardEvent) {
    const step = gridStep || 10;
    if (e.key === 'ArrowLeft') {
      e.preventDefault();
      moveNode(node.id, node.x - step, node.y);
    } else if (e.key === 'ArrowRight') {
      e.preventDefault();
      moveNode(node.id, node.x + step, node.y);
    } else if (e.key === 'ArrowUp') {
      e.preventDefault();
      moveNode(node.id, node.x, node.y - step);
    } else if (e.key === 'ArrowDown') {
      e.preventDefault();
      moveNode(node.id, node.x, node.y + step);
    }
  }

  return (
    <div
      role="button"
      tabIndex={0}
      aria-label={`Node ${node.name}`}
      onClick={(e) => selectNodes([node.id])}
      onKeyDown={onKeyDown}
      onMouseMove={(e) => state.active && updatePointer(e.clientX, e.clientY)}
      onMouseLeave={() => state.active && cancel()}
      style={{
        position: 'absolute',
        left: node.x,
        top: node.y,
        width: NODE_WIDTH,
        height: NODE_HEIGHT,
        border: selected ? '2px solid #3b82f6' : '1px solid #ddd',
        borderRadius: 6,
        background: '#fff',
        boxShadow: '0 1px 2px rgba(0,0,0,0.06)',
        userSelect: 'none',
        padding: 8,
      }}
    >
      <div style={{ display: 'flex', alignItems: 'center', gap: 6, fontWeight: 600, fontSize: 13, marginBottom: 10 }}>
        <span>{node.name}</span>
        {hasError && <span aria-label={`Node ${node.name} error`} title="Error" style={{ width: 8, height: 8, borderRadius: 4, background: '#ef4444' }} />}
      </div>
      {inPort && (
        <div
          role="button"
          aria-label={`Port in of ${node.name}`}
          onMouseUp={() => state.active && tryComplete(node.id, inPort.id)}
          style={{ position: 'absolute', left: -6, top: NODE_HEIGHT / 2 - 6, width: 12, height: 12, borderRadius: 6, background: '#16a34a', cursor: 'crosshair' }}
          title="in"
        />
      )}
      {outPort && (
        <div
          role="button"
          aria-label={`Port out of ${node.name}`}
          onMouseDown={(e) => begin(node.id, outPort.id)}
          style={{ position: 'absolute', right: -6, top: NODE_HEIGHT / 2 - 6, width: 12, height: 12, borderRadius: 6, background: '#2563eb', cursor: 'crosshair' }}
          title="out"
        />
      )}
    </div>
  );
}
