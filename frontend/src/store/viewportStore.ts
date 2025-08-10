import { create } from 'zustand';
import type { NodeModel } from '../types/workflow';

function clamp(v: number, min: number, max: number): number {
  return Math.max(min, Math.min(max, v));
}

interface ViewportState {
  scale: number;
  minScale: number;
  maxScale: number;
  offsetX: number;
  offsetY: number;
  width: number;
  height: number;
  setViewportSize(width: number, height: number): void;
  setScale(scale: number): void;
  panBy(dx: number, dy: number): void;
  zoomAt(clientX: number, clientY: number, deltaScale: number): void;
  fitToView(nodes: NodeModel[], padding?: number): void;
}

export const useViewportStore = create<ViewportState>((set, get) => ({
  scale: 1,
  minScale: 0.25,
  maxScale: 4,
  offsetX: 0,
  offsetY: 0,
  width: 800,
  height: 600,
  setViewportSize(width, height) {
    set({ width, height });
  },
  setScale(scale) {
    const { minScale, maxScale } = get();
    set({ scale: clamp(scale, minScale, maxScale) });
  },
  panBy(dx, dy) {
    const { offsetX, offsetY } = get();
    set({ offsetX: offsetX + dx, offsetY: offsetY + dy });
  },
  zoomAt(clientX, clientY, deltaScale) {
    const { scale, minScale, maxScale, offsetX, offsetY } = get();
    const worldX = (clientX - offsetX) / scale;
    const worldY = (clientY - offsetY) / scale;
    const newScale = clamp(scale * deltaScale, minScale, maxScale);
    const newOffsetX = clientX - worldX * newScale;
    const newOffsetY = clientY - worldY * newScale;
    set({ scale: newScale, offsetX: newOffsetX, offsetY: newOffsetY });
  },
  fitToView(nodes, padding = 32) {
    const { width, height, minScale, maxScale } = get();
    if (!nodes || nodes.length === 0) {
      set({ scale: 1, offsetX: 0, offsetY: 0 });
      return;
    }
    let minX = Number.POSITIVE_INFINITY;
    let minY = Number.POSITIVE_INFINITY;
    let maxX = Number.NEGATIVE_INFINITY;
    let maxY = Number.NEGATIVE_INFINITY;
    for (const n of nodes) {
      minX = Math.min(minX, n.x);
      minY = Math.min(minY, n.y);
      maxX = Math.max(maxX, n.x);
      maxY = Math.max(maxY, n.y);
    }
    const boxW = Math.max(1, maxX - minX || 1);
    const boxH = Math.max(1, maxY - minY || 1);
    const innerW = Math.max(1, width - 2 * padding);
    const innerH = Math.max(1, height - 2 * padding);
    const scaleX = innerW / boxW;
    const scaleY = innerH / boxH;
    const newScale = clamp(Math.min(scaleX, scaleY), minScale, maxScale);
    const offsetX = padding - newScale * minX;
    const offsetY = padding - newScale * minY;
    set({ scale: newScale, offsetX, offsetY });
  },
}));
