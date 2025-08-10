import React, { useState } from 'react';
import PalettePanel from '../components/PalettePanel';
import CanvasViewport from '../components/CanvasViewport';
import { ToastProvider, useToast } from '../context/ToastContext';
import { validateWorkflow, saveWorkflow, loadWorkflow, importWorkflowJSON, exportWorkflowJSON } from '../services/workflowApi';
import { useWorkflowStore } from '../store/workflowStore';

function ToolbarInner() {
  const { addToast } = useToast();
  const getModel = useWorkflowStore((s) => s.getModel);
  const [conflict, setConflict] = useState<{ latestVersion: string } | null>(null);

  async function onSave() {
    try {
      const model = getModel();
      const report = await validateWorkflow(model);
      if (!report.valid) {
        addToast(`Validation failed: ${report.errors[0]?.message || 'errors present'}`, 'error');
        return;
      }
      const res = await saveWorkflow(model, model.version);
      if ('conflict' in res) {
        setConflict({ latestVersion: res.latestVersion });
        addToast('Version conflict. Please reload latest.', 'error');
      } else {
        addToast(`Saved v${res.version}`, 'success');
      }
    } catch (e) {
      addToast('Save failed', 'error');
    }
  }

  async function onLoad() {
    try {
      const wf = await loadWorkflow(getModel().id);
      useWorkflowStore.setState((s) => ({ ...s, model: wf } as any));
      addToast('Loaded workflow', 'info');
    } catch (e) {
      addToast('Load failed', 'error');
    }
  }

  async function onImport() {
    try {
      const input = document.createElement('input');
      input.type = 'file';
      input.accept = 'application/json';
      input.onchange = async () => {
        const file = input.files?.[0];
        if (!file) return;
        const text = await file.text();
        try {
          const wf = await importWorkflowJSON(text);
          useWorkflowStore.setState((s) => ({ ...s, model: wf } as any));
          addToast('Imported workflow', 'success');
        } catch (e) {
          addToast('Import failed: invalid checksum or format', 'error');
        }
      };
      input.click();
    } catch (e) {
      addToast('Import failed', 'error');
    }
  }

  async function onExport() {
    try {
      const id = getModel().id;
      const json = await exportWorkflowJSON(id);
      const blob = new Blob([json], { type: 'application/json' });
      const url = URL.createObjectURL(blob);
      const a = document.createElement('a');
      a.href = url;
      a.download = `${id}.json`;
      a.click();
      URL.revokeObjectURL(url);
      addToast('Exported workflow', 'success');
    } catch (e) {
      addToast('Export failed', 'error');
    }
  }

  return (
    <div role="toolbar" aria-label="Workflow actions" style={{ display: 'flex', gap: 8, padding: 8, borderBottom: '1px solid #eee' }}>
      <button onClick={onSave}>Save</button>
      <button onClick={onLoad}>Load</button>
      <button onClick={onImport}>Import</button>
      <button onClick={onExport}>Export</button>
      <label style={{ marginLeft: 'auto' }}>
        <input type="checkbox" /> Snap to grid
      </label>
      {conflict && (
        <div role="dialog" aria-label="Conflict" style={{ marginLeft: 8, color: '#ef4444' }}>
          Conflict: latest {conflict.latestVersion}
        </div>
      )}
    </div>
  );
}

export function Toolbar() {
  return <ToolbarInner />;
}

interface WorkflowBuilderPageProps {
  isAuthenticated: boolean;
}

export default function WorkflowBuilderPage({ isAuthenticated }: WorkflowBuilderPageProps) {
  return (
    <ToastProvider>
      <div style={{ display: 'flex', flexDirection: 'column', height: '100vh' }}>
        <Toolbar />
        <div style={{ display: 'flex', flex: 1, minHeight: 0 }}>
          <PalettePanel isAuthenticated={isAuthenticated} />
          <CanvasViewport />
        </div>
      </div>
    </ToastProvider>
  );
}
