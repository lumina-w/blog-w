'use client';

import { useEffect, useState } from 'react';

type QueueItem = { id: string; body: string; moderationReason: string | null; author: { name: string }; post: { title: string } };

export function ModerationQueue() {
  const [items, setItems] = useState<QueueItem[]>([]);

  async function load() {
    const response = await fetch('/api/admin/comments');
    if (response.ok) setItems(await response.json());
  }

  useEffect(() => {
    void load();
  }, []);

  async function decide(id: string, status: 'published' | 'rejected') {
    await fetch('/api/admin/comments', { method: 'PATCH', headers: { 'Content-Type': 'application/json' }, body: JSON.stringify({ id, status }) });
    setItems((current) => current.filter((item) => item.id !== id));
  }

  if (!items.length) return <p className="text-text-muted">No hay comentarios pendientes.</p>;
  return (
    <ul className="flex flex-col gap-4">
      {items.map((item) => (
        <li key={item.id} className="rounded-xl border border-light bg-card p-5">
          <p className="text-xs text-text-muted">{item.author.name} · {item.post.title}</p>
          <p className="mt-2 text-text-primary">{item.body}</p>
          <p className="mt-2 text-xs text-text-muted">Motivo: {item.moderationReason ?? 'Revisión manual'}</p>
          <div className="mt-4 flex gap-3">
            <button type="button" onClick={() => decide(item.id, 'published')} className="btn-primary">Aprobar</button>
            <button type="button" onClick={() => decide(item.id, 'rejected')} className="btn-ghost">Rechazar</button>
          </div>
        </li>
      ))}
    </ul>
  );
}
