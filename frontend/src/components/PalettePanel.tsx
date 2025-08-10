import React, { useEffect, useMemo, useState } from 'react';

type Category = { id: string; name: string; order?: number };
type ComponentItem = {
  id: string;
  serverId: string;
  category: string;
  name: string;
  description?: string;
  version?: string;
};

type ComponentsResponse = {
  categories: Category[];
  components: ComponentItem[];
};

import { authenticatedFetch, AuthService } from '../services/authService';

async function fetchComponents(signal?: AbortSignal): Promise<ComponentsResponse> {
  const res = await authenticatedFetch('/api/v1/mcp/components', { signal });
  if (!res.ok) throw new Error('fetch_failed');
  return res.json();
}

interface PalettePanelProps {
  isAuthenticated: boolean;
}

export default function PalettePanel({ isAuthenticated }: PalettePanelProps) {
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [categories, setCategories] = useState<Category[]>([]);
  const [components, setComponents] = useState<ComponentItem[]>([]);
  const [query, setQuery] = useState('');

  useEffect(() => {
    if (!isAuthenticated) {
      setError('Authentication required');
      setLoading(false);
      return;
    }

    const loadComponents = async () => {
      setLoading(true);
      setError(null);
      
      try {
        const data = await fetchComponents();
        setCategories(data.categories || []);
        setComponents(data.components || []);
      } catch (err) {
        setError('load_failed');
      } finally {
        setLoading(false);
      }
    };

    loadComponents();
  }, [isAuthenticated]);

  const filtered = useMemo(() => {
    const q = query.trim().toLowerCase();
    if (!q) return components;
    return components.filter((c) =>
      c.name.toLowerCase().includes(q) || (c.description || '').toLowerCase().includes(q)
    );
  }, [components, query]);

  const byCategory = useMemo(() => {
    const map: Record<string, ComponentItem[]> = {};
    for (const c of filtered) {
      (map[c.category] ||= []).push(c);
    }
    return map;
  }, [filtered]);

  function onRetry() {
    if (!isAuthenticated) {
      setError('Authentication required');
      return;
    }
    
    setLoading(true);
    setError(null);
    fetchComponents()
      .then((data) => {
        setCategories(data.categories || []);
        setComponents(data.components || []);
      })
      .catch(() => setError('load_failed'))
      .finally(() => setLoading(false));
  }

  function handleDragStart(item: ComponentItem, ev: React.DragEvent<HTMLDivElement>) {
    try {
      const payload = JSON.stringify({
        type: 'palette-component',
        id: item.id,
        name: item.name,
        serverId: item.serverId,
        category: item.category,
        version: item.version || '0.0.0',
      });
      ev.dataTransfer.setData('application/json', payload);
      ev.dataTransfer.effectAllowed = 'copy';
    } catch {}
  }

  return (
    <aside aria-label="Palette" style={{ width: 280, borderRight: '1px solid #eee', padding: 8, overflow: 'auto' }}>
      <input
        aria-label="Search components"
        placeholder="Search..."
        style={{ width: '100%', marginBottom: 8 }}
        value={query}
        onChange={(e) => setQuery(e.target.value)}
      />
      {loading && <div>Loading...</div>}
      {error && (
        <div>
          <div style={{ color: 'crimson', marginBottom: 8 }}>Failed to load components.</div>
          <button onClick={onRetry}>Retry</button>
        </div>
      )}
      {!loading && !error && (
        <div>
          {categories
            .filter((cat) => (byCategory[cat.id] || []).length > 0)
            .sort((a, b) => (a.order || 0) - (b.order || 0))
            .map((cat) => (
              <section key={cat.id} aria-label={`Category ${cat.name}`} style={{ marginBottom: 12 }}>
                <div style={{ fontWeight: 600, marginBottom: 6 }}>{cat.name}</div>
                <div style={{ display: 'flex', flexDirection: 'column', gap: 6 }}>
                  {(byCategory[cat.id] || []).map((item) => (
                    <div
                      key={item.id}
                      role="button"
                      aria-label={`Component ${item.name}`}
                      draggable
                      onDragStart={(ev) => handleDragStart(item, ev)}
                      style={{
                        padding: 6,
                        border: '1px solid #ddd',
                        borderRadius: 4,
                        background: '#fff',
                        cursor: 'grab',
                      }}
                    >
                      <div style={{ fontWeight: 500 }}>{item.name}</div>
                      {item.description && (
                        <div style={{ fontSize: 12, color: '#555' }}>{item.description}</div>
                      )}
                    </div>
                  ))}
                </div>
              </section>
            ))}
        </div>
      )}
    </aside>
  );
}
