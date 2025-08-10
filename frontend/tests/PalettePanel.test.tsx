import React from 'react';
import { describe, it, expect, beforeEach, vi } from 'vitest';
import { render, screen, fireEvent, waitFor } from '@testing-library/react';
import PalettePanel from '../src/components/PalettePanel';

const mockResponse = {
  categories: [
    { id: 'tools', name: 'Tools', order: 1 },
    { id: 'events', name: 'Events', order: 2 },
  ],
  components: [
    { id: 'gh-search', serverId: 'github', category: 'tools', name: 'GitHub Search', description: 'Search repos' },
    { id: 'aws-sts', serverId: 'aws', category: 'tools', name: 'AWS STS', description: 'Caller identity' },
  ],
};

describe('PalettePanel', () => {
  beforeEach(() => {
    vi.restoreAllMocks();
  });

  it('loads and displays components; search filters list', async () => {
    vi.spyOn(global, 'fetch').mockResolvedValueOnce(new Response(JSON.stringify(mockResponse)) as any);
    render(<PalettePanel isAuthenticated={true} />);
    expect(await screen.findByText(/GitHub Search/i)).not.toBeUndefined();
    const search = screen.getByLabelText(/search components/i) as HTMLInputElement;
    fireEvent.change(search, { target: { value: 'aws' } });
    await waitFor(() => {
      expect(screen.queryByText(/GitHub Search/i)).toBeNull();
      expect(screen.getByText(/AWS STS/i)).not.toBeUndefined();
    });
  });

  it('shows retry on error and recovers', async () => {
    vi.spyOn(global, 'fetch').mockRejectedValueOnce(new Error('boom'));
    render(<PalettePanel isAuthenticated={true} />);
    expect(await screen.findByText(/Failed to load/)).not.toBeUndefined();
    // On retry
    vi.spyOn(global, 'fetch').mockResolvedValueOnce(new Response(JSON.stringify(mockResponse)) as any);
    fireEvent.click(screen.getByText(/Retry/i));
    expect(await screen.findByText(/GitHub Search/i)).not.toBeUndefined();
  });

  it('sets drag payload on dragstart', async () => {
    vi.spyOn(global, 'fetch').mockResolvedValueOnce(new Response(JSON.stringify(mockResponse)) as any);
    render(<PalettePanel isAuthenticated={true} />);
    const item = await screen.findByRole('button', { name: /Component GitHub Search/i });
    const dt = { setData: vi.fn(), effectAllowed: '' } as any;
    fireEvent.dragStart(item, { dataTransfer: dt });
    expect(dt.setData).toHaveBeenCalledWith(
      'application/json',
      expect.stringContaining('"id":"gh-search"')
    );
  });
});
