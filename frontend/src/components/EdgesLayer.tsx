import React from 'react';
import type { EdgeModel, NodeModel } from '../types/workflow';
import { getPortAnchor } from './NodeView';

export type EdgeStatus = 'pending' | 'ok' | 'error' | undefined;
export type EdgeMeta = { status: EdgeStatus; message?: string };

export default function EdgesLayer({ nodes, edges, metaByEdgeId }: { nodes: NodeModel[]; edges: EdgeModel[]; metaByEdgeId?: Record<string, EdgeMeta> }) {
  const nodeMap = new Map(nodes.map((n) => [n.id, n] as const));
  return (
    <svg aria-label="Edges" style={{ position: 'absolute', inset: 0, pointerEvents: 'none' }}>
      {edges.map((e) => {
        const src = nodeMap.get(e.sourceNodeId);
        const dst = nodeMap.get(e.targetNodeId);
        if (!src || !dst) return null;
        const a = getPortAnchor(src, e.sourcePortId, 'out');
        const b = getPortAnchor(dst, e.targetPortId, 'in');
        const meta = metaByEdgeId?.[e.id];
        const st = meta?.status;
        const stroke = st === 'ok' ? '#16a34a' : st === 'error' ? '#ef4444' : '#94a3b8';
        const dash = st === 'pending' ? '4 2' : undefined;
        return (
          <g key={e.id}>
            <line x1={a.x} y1={a.y} x2={b.x} y2={b.y} stroke={stroke} strokeDasharray={dash} strokeWidth={2} />
            {(meta?.message || st) && <title>{meta?.message || st}</title>}
          </g>
        );
      })}
    </svg>
  );
}
