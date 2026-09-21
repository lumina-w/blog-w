'use client';

import { useRouter } from 'next/navigation';
import { useState } from 'react';

import { POST_CATEGORIES } from '@/types';

export function ComposeForm() {
  const router = useRouter();
  const [title, setTitle] = useState('');
  const [description, setDescription] = useState('');
  const [body, setBody] = useState('');
  const [cover, setCover] = useState('');
  const [category, setCategory] = useState<(typeof POST_CATEGORIES)[number]>(POST_CATEGORIES[0]);
  const [pending, setPending] = useState(false);

  async function save(status: 'draft' | 'published') {
    setPending(true);
    const res = await fetch('/api/posts', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ title, description, body, cover, category, status }),
    });
    setPending(false);
    if (res.ok) {
      const post = await res.json();
      router.push(status === 'published' ? `/posts/${post.slug}` : '/admin/compose');
    }
  }

  return (
    <form className="flex flex-col gap-5" onSubmit={(e) => e.preventDefault()}>
      <input
        value={title}
        onChange={(e) => setTitle(e.target.value)}
        placeholder="Título"
        className="rounded-lg border border-light bg-card p-3 font-heading text-lg text-text-primary outline-none focus:border-brand"
      />
      <textarea
        value={description}
        onChange={(e) => setDescription(e.target.value)}
        placeholder="Descripción breve"
        rows={2}
        maxLength={200}
        className="rounded-lg border border-light bg-card p-3 text-sm text-text-primary outline-none focus:border-brand"
      />
      <input
        value={cover}
        onChange={(e) => setCover(e.target.value)}
        placeholder="URL de portada"
        className="rounded-lg border border-light bg-card p-3 text-sm text-text-primary outline-none focus:border-brand"
      />
      <select
        value={category}
        onChange={(e) => setCategory(e.target.value as (typeof POST_CATEGORIES)[number])}
        className="rounded-lg border border-light bg-card p-3 text-sm text-text-primary outline-none focus:border-brand"
      >
        {POST_CATEGORIES.map((c) => (
          <option key={c} value={c}>
            {c}
          </option>
        ))}
      </select>
      <textarea
        value={body}
        onChange={(e) => setBody(e.target.value)}
        placeholder="Contenido del post"
        rows={16}
        className="rounded-lg border border-light bg-card p-3 text-sm text-text-primary outline-none focus:border-brand"
      />

      <div className="flex gap-4">
        <button type="button" disabled={pending} onClick={() => save('draft')} className="btn-ghost">
          Guardar borrador
        </button>
        <button type="button" disabled={pending} onClick={() => save('published')} className="btn-primary">
          Publicar
        </button>
      </div>
    </form>
  );
}
