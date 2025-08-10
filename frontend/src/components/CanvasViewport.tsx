import React, { useEffect, useRef, useState } from 'react';
import { useViewportStore } from '../store/viewportStore';
import { useWorkflowStore } from '../store/workflowStore';
import GraphLayer from './GraphLayer';

function useSize(ref: React.RefObject<HTMLElement>) {
  const setViewportSize = useViewportStore((s) => s.setViewportSize);
  useEffect(() => {
    function update() {
      const el = ref.current as HTMLElement | null;
      if (!el) return;
      const rect = el.getBoundingClientRect();
      setViewportSize(Math.max(1, Math.floor(rect.width)), Math.max(1, Math.floor(rect.height)));
    }
    update();
    const obs = new ResizeObserver(update);
    if (ref.current) obs.observe(ref.current);
    return () => obs.disconnect();
  }, [ref, setViewportSize]);
}

export default function CanvasViewport() {
  const ref = useRef<HTMLDivElement>(null);
  useSize(ref);

  const { scale, offsetX, offsetY, panBy, setScale, zoomAt } = useViewportStore((s) => ({
    scale: s.scale,
    offsetX: s.offsetX,
    offsetY: s.offsetY,
    panBy: s.panBy,
    setScale: s.setScale,
    zoomAt: s.zoomAt,
  }));

  const marqueeSelect = useWorkflowStore((s) => s.marqueeSelect);
  const addNode = useWorkflowStore((s) => s.addNode);

  const [dragging, setDragging] = useState<null | { mode: 'pan' | 'marquee'; startX: number; startY: number }>(null);
  const [marquee, setMarquee] = useState<null | { x1: number; y1: number; x2: number; y2: number }>(null);
  const [isDragOver, setIsDragOver] = useState(false);

  function toWorld(clientX: number, clientY: number) {
    return { x: (clientX - offsetX) / scale, y: (clientY - offsetY) / scale };
  }

  function onMouseDown(e: React.MouseEvent) {
    if (!ref.current || e.button !== 0) return;
    const mode: 'pan' | 'marquee' = e.shiftKey ? 'marquee' : 'pan';
    setDragging({ mode, startX: e.clientX, startY: e.clientY });
    if (mode === 'marquee') {
      setMarquee({ x1: e.clientX, y1: e.clientY, x2: e.clientX, y2: e.clientY });
    }
  }

  function onMouseMove(e: React.MouseEvent) {
    if (!dragging) return;
    if (dragging.mode === 'pan') {
      const dx = e.clientX - dragging.startX;
      const dy = e.clientY - dragging.startY;
      panBy(dx, dy);
      setDragging({ ...dragging, startX: e.clientX, startY: e.clientY });
    } else if (dragging.mode === 'marquee') {
      setMarquee((m) => (m ? { ...m, x2: e.clientX, y2: e.clientY } : m));
    }
  }

  function onMouseUp() {
    if (dragging?.mode === 'marquee' && marquee) {
      const x1 = Math.min(marquee.x1, marquee.x2);
      const y1 = Math.min(marquee.y1, marquee.y2);
      const x2 = Math.max(marquee.x1, marquee.x2);
      const y2 = Math.max(marquee.y1, marquee.y2);
      const w1 = toWorld(x1, y1);
      const w2 = toWorld(x2, y2);
      marqueeSelect(w1.x, w1.y, w2.x, w2.y);
    }
    setDragging(null);
    setMarquee(null);
  }

  function onWheel(e: React.WheelEvent) {
    e.preventDefault();
    const delta = e.deltaY < 0 ? 1.1 : 0.9;
    zoomAt(e.clientX, e.clientY, delta);
  }

  function onDragOver(e: React.DragEvent) {
    e.preventDefault();
    e.dataTransfer.dropEffect = 'copy';
    setIsDragOver(true);
  }

  function onDragLeave(e: React.DragEvent) {
    setIsDragOver(false);
  }

  function onDrop(e: React.DragEvent) {
    e.preventDefault();
    
    try {
      const data = e.dataTransfer.getData('application/json');
      if (!data) return;
      
      const component = JSON.parse(data);
      if (component.type !== 'palette-component') return;
      
      const worldPos = toWorld(e.clientX, e.clientY);
      
      // Créer un nouveau nœud basé sur le composant
      const newNode = {
        id: `${component.id}-${Date.now()}`,
        type: component.id,
        name: component.name,
        x: worldPos.x,
        y: worldPos.y,
        z: 0,
        ports: [
          { id: 'input', label: 'Input', dataType: 'any', direction: 'in' as const },
          { id: 'output', label: 'Output', dataType: 'any', direction: 'out' as const }
        ]
      };
      
      addNode(newNode);
      setIsDragOver(false);
      console.log('Node added successfully:', newNode);
    } catch (error) {
      console.error('Error dropping component:', error);
      setIsDragOver(false);
    }
  }

  return (
    <main
      aria-label="Canvas"
      ref={ref}
      onMouseDown={onMouseDown}
      onMouseMove={onMouseMove}
      onMouseUp={onMouseUp}
      onWheel={onWheel}
      onDragOver={onDragOver}
      onDrop={onDrop}
      onDragLeave={onDragLeave}
      style={{ 
        flex: 1, 
        position: 'relative', 
        overflow: 'hidden', 
        cursor: dragging?.mode === 'pan' ? 'grabbing' : 'default',
        border: isDragOver ? '2px dashed #3b82f6' : 'none',
        backgroundColor: isDragOver ? 'rgba(59, 130, 246, 0.1)' : 'transparent'
      }}
    >
      <div
        style={{
          position: 'absolute',
          left: offsetX,
          top: offsetY,
          transform: `scale(${scale})`,
          transformOrigin: '0 0',
          width: '100%',
          height: '100%',
        }}
      >
        <GraphLayer />
      </div>
      {marquee && (
        <div
          aria-label="Selection"
          style={{
            position: 'absolute',
            pointerEvents: 'none',
            left: Math.min(marquee.x1, marquee.x2),
            top: Math.min(marquee.y1, marquee.y2),
            width: Math.abs(marquee.x2 - marquee.x1),
            height: Math.abs(marquee.y2 - marquee.y1),
            border: '1px dashed #3b82f6',
            background: 'rgba(59,130,246,0.1)'
          }}
        />
      )}
    </main>
  );
}
