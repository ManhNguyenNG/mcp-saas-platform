import { create } from 'zustand';
import type { WorkflowModel, NodeModel, EdgeModel, PortModel } from '../types/workflow';

function snap(value: number, step: number): number {
  return Math.round(value / step) * step;
}

function rectFromPoints(x1: number, y1: number, x2: number, y2: number) {
  const left = Math.min(x1, x2);
  const top = Math.min(y1, y2);
  const right = Math.max(x1, x2);
  const bottom = Math.max(y1, y2);
  return { left, top, right, bottom };
}

function pointInRect(x: number, y: number, rect: { left: number; top: number; right: number; bottom: number }) {
  return x >= rect.left && x <= rect.right && y >= rect.top && y <= rect.bottom;
}

function bumpPatchVersion(v: string): string {
  const parts = v.split('.').map((n) => parseInt(n, 10));
  if (parts.length !== 3 || parts.some((n) => Number.isNaN(n))) return '0.0.1';
  parts[2] += 1;
  return parts.join('.');
}

interface WorkflowState {
  model: WorkflowModel;
  history: WorkflowModel[];
  future: WorkflowModel[];
  gridStep: number;
  selectedNodeIds: string[];
  setGridStep(step: number): void;
  addNode(node: NodeModel): void;
  moveNode(id: string, x: number, y: number): void;
  removeNode(id: string): void;
  addEdge(edge: EdgeModel): void;
  removeEdge(id: string): void;
  undo(): void;
  redo(): void;
  // Task 3 additions
  canConnect(sourceNodeId: string, sourcePortId: string, targetNodeId: string, targetPortId: string): boolean;
  connectPorts(sourceNodeId: string, sourcePortId: string, targetNodeId: string, targetPortId: string): boolean;
  selectNodes(ids: string[]): void;
  clearSelection(): void;
  marqueeSelect(x1: number, y1: number, x2: number, y2: number): void;
  moveSelectedBy(dx: number, dy: number): void;
  deleteSelected(): void;
  // Task 4 selectors
  getModel(): WorkflowModel;
  getNodes(): NodeModel[];
  getEdges(): EdgeModel[];
}

function cloneModel(model: WorkflowModel): WorkflowModel {
  return JSON.parse(JSON.stringify(model));
}

function findNode(model: WorkflowModel, id: string): NodeModel | undefined {
  return model.nodes.find((n) => n.id === id);
}

function findPort(node: NodeModel | undefined, portId: string): PortModel | undefined {
  return node?.ports.find((p) => p.id === portId);
}

export const useWorkflowStore = create<WorkflowState>((set, get) => ({
  model: { id: 'draft', version: '0.0.1', nodes: [], edges: [] },
  history: [],
  future: [],
  gridStep: 8,
  selectedNodeIds: [],
  setGridStep(step) {
    set({ gridStep: Math.max(1, step) });
  },
  addNode(node) {
    const state = get();
    const snapped = { ...node, x: snap(node.x, state.gridStep), y: snap(node.y, state.gridStep) };
    const next = cloneModel(state.model);
    next.nodes.push(snapped);
    next.version = bumpPatchVersion(state.model.version);
    set({ model: next, history: [...state.history, state.model], future: [] });
  },
  moveNode(id, x, y) {
    const state = get();
    const next = cloneModel(state.model);
    const n = next.nodes.find((n) => n.id === id);
    if (!n) return;
    n.x = snap(x, state.gridStep);
    n.y = snap(y, state.gridStep);
    next.version = bumpPatchVersion(state.model.version);
    set({ model: next, history: [...state.history, state.model], future: [] });
  },
  removeNode(id) {
    const state = get();
    const next = cloneModel(state.model);
    next.nodes = next.nodes.filter((n) => n.id !== id);
    next.edges = next.edges.filter((e) => e.sourceNodeId !== id && e.targetNodeId !== id);
    next.version = bumpPatchVersion(state.model.version);
    const newSelected = state.selectedNodeIds.filter((nid) => nid !== id);
    set({ model: next, history: [...state.history, state.model], future: [], selectedNodeIds: newSelected });
  },
  addEdge(edge) {
    const state = get();
    const next = cloneModel(state.model);
    next.edges.push(edge);
    next.version = bumpPatchVersion(state.model.version);
    set({ model: next, history: [...state.history, state.model], future: [] });
  },
  removeEdge(id) {
    const state = get();
    const next = cloneModel(state.model);
    next.edges = next.edges.filter((e) => e.id !== id);
    next.version = bumpPatchVersion(state.model.version);
    set({ model: next, history: [...state.history, state.model], future: [] });
  },
  undo() {
    const { history, model, future } = get();
    if (history.length === 0) return;
    const prev = history[history.length - 1];
    // restore previous snapshot including its version
    set({ model: prev, history: history.slice(0, -1), future: [model, ...future] });
  },
  redo() {
    const { history, model, future } = get();
    if (future.length === 0) return;
    const next = future[0];
    // restore future snapshot including its version
    set({ model: next, history: [...history, model], future: future.slice(1) });
  },
  canConnect(sourceNodeId, sourcePortId, targetNodeId, targetPortId) {
    const { model } = get();
    if (sourceNodeId === targetNodeId) return false;
    const srcNode = findNode(model, sourceNodeId);
    const dstNode = findNode(model, targetNodeId);
    const src = findPort(srcNode, sourcePortId);
    const dst = findPort(dstNode, targetPortId);
    if (!src || !dst) return false;
    if (src.direction !== 'out' || dst.direction !== 'in') return false;
    if (src.dataType !== dst.dataType) return false;
    // Prevent duplicate edges
    const exists = model.edges.some(
      (e) =>
        e.sourceNodeId === sourceNodeId &&
        e.sourcePortId === sourcePortId &&
        e.targetNodeId === targetNodeId &&
        e.targetPortId === targetPortId,
    );
    if (exists) return false;
    return true;
  },
  connectPorts(sourceNodeId, sourcePortId, targetNodeId, targetPortId) {
    if (!get().canConnect(sourceNodeId, sourcePortId, targetNodeId, targetPortId)) return false;
    const state = get();
    const next = cloneModel(state.model);
    const edge: EdgeModel = {
      id: `${sourceNodeId}:${sourcePortId}->${targetNodeId}:${targetPortId}`,
      sourceNodeId,
      sourcePortId,
      targetNodeId,
      targetPortId,
    };
    next.edges.push(edge);
    next.version = bumpPatchVersion(state.model.version);
    set({ model: next, history: [...state.history, state.model], future: [] });
    return true;
  },
  selectNodes(ids) {
    set({ selectedNodeIds: Array.from(new Set(ids)) });
  },
  clearSelection() {
    set({ selectedNodeIds: [] });
  },
  marqueeSelect(x1, y1, x2, y2) {
    const { model } = get();
    const rect = rectFromPoints(x1, y1, x2, y2);
    const selected = model.nodes.filter((n) => pointInRect(n.x, n.y, rect)).map((n) => n.id);
    set({ selectedNodeIds: selected });
  },
  moveSelectedBy(dx, dy) {
    const state = get();
    if (state.selectedNodeIds.length === 0) return;
    const next = cloneModel(state.model);
    for (const id of state.selectedNodeIds) {
      const n = next.nodes.find((node) => node.id === id);
      if (!n) continue;
      n.x = snap(n.x + dx, state.gridStep);
      n.y = snap(n.y + dy, state.gridStep);
    }
    next.version = bumpPatchVersion(state.model.version);
    set({ model: next, history: [...state.history, state.model], future: [] });
  },
  deleteSelected() {
    const state = get();
    for (const id of state.selectedNodeIds) {
      // reuse removeNode to update edges/history per removal
      get().removeNode(id);
    }
    set({ selectedNodeIds: [] });
  },
  getModel() {
    return get().model;
  },
  getNodes() {
    return get().model.nodes;
  },
  getEdges() {
    return get().model.edges;
  },
}));
