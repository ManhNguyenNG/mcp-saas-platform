import React, { useMemo, useState } from 'react';
import { useWorkflowStore } from '../store/workflowStore';
import NodeView from './NodeView';
import EdgesLayer, { EdgeMeta } from './EdgesLayer';
import { ConnectionProvider, ConnectionState } from '../context/ConnectionContext';
import type { NodeModel } from '../types/workflow';
import { getPortAnchor } from './NodeView';
import { startValidation } from '../services/validationClient';

export default function GraphLayer() {
  const nodes = useWorkflowStore((s) => s.getNodes());
  const edges = useWorkflowStore((s) => s.getEdges());
  const connectPorts = useWorkflowStore((s) => s.connectPorts);
  const getModel = useWorkflowStore((s) => s.getModel);

  const [conn, setConn] = useState<ConnectionState>({ active: false });
  const [metaByEdgeId, setMetaByEdgeId] = useState<Record<string, EdgeMeta>>({});
  const [handlesByEdgeId, setHandlesByEdgeId] = useState<Record<string, { cancel: () => void }>>({});

  const ctx = useMemo(
    () => ({
      state: conn,
      begin: (sourceNodeId: string, sourcePortId: string) => setConn({ active: true, sourceNodeId, sourcePortId, pointerX: 0, pointerY: 0 }),
      updatePointer: (x: number, y: number) => setConn((c) => (c.active ? { ...c, pointerX: x, pointerY: y } : c)),
      tryComplete: (targetNodeId: string, targetPortId: string) => {
        setConn((c) => {
          if (!c.active) return c;
          const ok = connectPorts(c.sourceNodeId, c.sourcePortId, targetNodeId, targetPortId);
          if (ok) {
            const lastEdge = useWorkflowStore.getState().getEdges().slice(-1)[0];
            if (lastEdge) {
              const prev = handlesByEdgeId[lastEdge.id];
              if (prev) prev.cancel();

              setMetaByEdgeId((m) => ({ ...m, [lastEdge.id]: { status: 'pending' } }));
              const wf = getModel();
              const handle = startValidation(
                {
                  sourceNodeId: lastEdge.sourceNodeId,
                  sourcePortId: lastEdge.sourcePortId,
                  targetNodeId: lastEdge.targetNodeId,
                  targetPortId: lastEdge.targetPortId,
                  workflowVersion: wf.version,
                },
                {
                  onResult: (code, message) => {
                    setMetaByEdgeId((m) => ({ ...m, [lastEdge.id]: { status: code === 'OK' ? 'ok' : 'error', message } }));
                  },
                  onSummary: (ok) => {
                    setMetaByEdgeId((m) => ({ ...m, [lastEdge.id]: { status: ok ? 'ok' : 'error', message: ok ? 'OK' : 'Validation failed' } }));
                  },
                }
              );
              setHandlesByEdgeId((h) => ({ ...h, [lastEdge.id]: handle }));
            }
          }
          return { active: false };
        });
      },
      cancel: () => setConn({ active: false }),
    }),
    [conn, connectPorts, getModel, handlesByEdgeId]
  );

  const nodeMap = useMemo(() => new Map(nodes.map((n) => [n.id, n] as const)), [nodes]);

  const preview = useMemo(() => {
    if (!conn.active) return null;
    const srcNode = nodeMap.get(conn.sourceNodeId) as NodeModel | undefined;
    if (!srcNode) return null;
    const a = getPortAnchor(srcNode, conn.sourcePortId, 'out');
    return { x1: a.x, y1: a.y, x2: conn.pointerX, y2: conn.pointerY };
  }, [conn, nodeMap]);

  const nodeErrorSet = useMemo(() => {
    const set = new Set<string>();
    for (const e of edges) {
      if (metaByEdgeId[e.id]?.status === 'error') {
        set.add(e.sourceNodeId);
        set.add(e.targetNodeId);
      }
    }
    return set;
  }, [edges, metaByEdgeId]);

  return (
    <ConnectionProvider value={ctx}>
      <div aria-label="Graph" style={{ position: 'absolute', inset: 0 }}>
        <EdgesLayer nodes={nodes} edges={edges} metaByEdgeId={metaByEdgeId} />
        {preview && (
          <svg style={{ position: 'absolute', inset: 0, pointerEvents: 'none' }}>
            <line x1={preview.x1} y1={preview.y1} x2={preview.x2} y2={preview.y2} stroke="#22c55e" strokeDasharray="4 2" />
          </svg>
        )}
        {nodes.map((n) => (
          <NodeView key={n.id} node={n} hasError={nodeErrorSet.has(n.id)} />
        ))}
      </div>
    </ConnectionProvider>
  );
}
