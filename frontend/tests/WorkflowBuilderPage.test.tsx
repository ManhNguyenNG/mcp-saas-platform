import React from 'react';
import { describe, it, expect } from 'vitest';
import { render, screen } from '@testing-library/react';
import { MemoryRouter, Routes, Route } from 'react-router-dom';
import WorkflowBuilderPage from '../src/pages/WorkflowBuilderPage';

describe('WorkflowBuilderPage scaffolding', () => {
  it('renders toolbar, palette and canvas', () => {
    render(
      <MemoryRouter initialEntries={["/workflow"]}>
        <Routes>
          <Route path="/workflow" element={<WorkflowBuilderPage isAuthenticated={true} />} />
        </Routes>
      </MemoryRouter>
    );
    expect(screen.getByRole('toolbar', { name: /workflow actions/i })).to.not.equal(undefined);
    expect(screen.getByLabelText(/palette/i)).to.not.equal(undefined);
    expect(screen.getByLabelText(/canvas/i)).to.not.equal(undefined);
  });
});
