import type { WorkflowModel } from '../types/workflow';

export type ValidationIssue = { code: string; message: string; nodeId?: string; edgeId?: string };
export type ValidationReport = { valid: boolean; errors: ValidationIssue[]; warnings: ValidationIssue[]; checksum?: string };

import { authenticatedFetch } from './authService';

export async function validateWorkflow(model: WorkflowModel): Promise<ValidationReport> {
  const res = await authenticatedFetch('/api/v1/workflows/validate', {
    method: 'POST',
    body: JSON.stringify(model),
  });
  if (!res.ok) throw new Error('validate_failed');
  return res.json();
}

export async function saveWorkflow(model: WorkflowModel, currentVersion?: string): Promise<{ version: string } | { conflict: true; latestVersion: string }> {
  const res = await authenticatedFetch('/api/v1/workflows', {
    method: 'POST',
    headers: { 'If-Match': currentVersion || '' },
    body: JSON.stringify(model),
  });
  if (res.status === 409) {
    const data = await res.json().catch(() => ({}));
    return { conflict: true, latestVersion: data.latestVersion || 'unknown' } as const;
  }
  if (!res.ok) throw new Error('save_failed');
  const data = await res.json().catch(() => ({}));
  return { version: data.version || model.version } as const;
}

export async function loadWorkflow(id: string): Promise<WorkflowModel> {
  const res = await authenticatedFetch(`/api/v1/workflows/${encodeURIComponent(id)}`);
  if (!res.ok) throw new Error('load_failed');
  return res.json();
}

export async function importWorkflowJSON(fileText: string): Promise<WorkflowModel> {
  const res = await authenticatedFetch('/api/v1/workflows/import', {
    method: 'POST',
    body: fileText,
  });
  if (!res.ok) throw new Error('import_failed');
  return res.json();
}

export async function exportWorkflowJSON(id: string): Promise<string> {
  const res = await fetch(`/api/v1/workflows/${encodeURIComponent(id)}/export`);
  if (!res.ok) throw new Error('export_failed');
  return res.text();
}
