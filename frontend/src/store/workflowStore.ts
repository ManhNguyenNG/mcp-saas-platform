import { create } from 'zustand';
import type { WorkflowModel, NodeModel, EdgeModel } from '../types/workflow';

function snap(value: number, step: number): number {
  return Math.round(value / step) * step;
}

interface WorkflowState {
  model: WorkflowModel;
  history: WorkflowModel[];
  future: WorkflowModel[];
  gridStep: number;
  setGridStep(step: number): void;
  addNode(node: NodeModel): void;
  moveNode(id: string, x: number, y: number): void;
  removeNode(id: string): void;
  addEdge(edge: EdgeModel): void;
  removeEdge(id: string): void;
  undo(): void;
  redo(): void;
}

function cloneModel(model: WorkflowModel): WorkflowModel {
  return JSON.parse(JSON.stringify(model));
}

export const useWorkflowStore = create<WorkflowState>((set, get) => ({
  model: { id: 'draft', version: '0.0.1', nodes: [], edges: [] },
  history: [],
  future: [],
  gridStep: 8,
  setGridStep(step) {
    set({ gridStep: Math.max(1, step) });
  },
  addNode(node) {
    const state = get();
    const snapped = { ...node, x: snap(node.x, state.gridStep), y: snap(node.y, state.gridStep) };
    const next = cloneModel(state.model);
    next.nodes.push(snapped);
    set({ model: next, history: [...state.history, state.model], future: [] });
  },
  moveNode(id, x, y) {
    const state = get();
    const next = cloneModel(state.model);
    const n = next.nodes.find((n) => n.id === id);
    if (!n) return;
    n.x = snap(x, state.gridStep);
    n.y = snap(y, state.gridStep);
    set({ model: next, history: [...state.history, state.model], future: [] });
  },
  removeNode(id) {
    const state = get();
    const next = cloneModel(state.model);
    next.nodes = next.nodes.filter((n) => n.id !== id);
    next.edges = next.edges.filter((e) => e.sourceNodeId !== id && e.targetNodeId !== id);
    set({ model: next, history: [...state.history, state.model], future: [] });
  },
  addEdge(edge) {
    const state = get();
    const next = cloneModel(state.model);
    next.edges.push(edge);
    set({ model: next, history: [...state.history, state.model], future: [] });
  },
  removeEdge(id) {
    const state = get();
    const next = cloneModel(state.model);
    next.edges = next.edges.filter((e) => e.id !== id);
    set({ model: next, history: [...state.history, state.model], future: [] });
  },
  undo() {
    const { history, model, future } = get();
    if (history.length === 0) return;
    const prev = history[history.length - 1];
    set({ model: prev, history: history.slice(0, -1), future: [model, ...future] });
  },
  redo() {
    const { history, model, future } = get();
    if (future.length === 0) return;
    const next = future[0];
    set({ model: next, history: [...history, model], future: future.slice(1) });
  },
}));
