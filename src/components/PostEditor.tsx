'use client';

import { useRouter } from 'next/navigation';
import { useRef, useState } from 'react';

import { FormNotice } from '@/components/auth/FormNotice';
import { ImageUpload } from '@/components/ImageUpload';
import { MarkdownBody } from '@/components/MarkdownBody';
import { CATEGORIES } from '@/lib/categories';

export type EditorPost = {
  id: string;
  title: string;
  description: string;
  body: string;
  category: string;
  tags: string[];
  cover: string | null;
  status: string;
  reviewNote: string | null;
};

type Props = { post?: EditorPost; isAdmin: boolean };

const STATUS_NOTE: Record<string, string> = {
  draft: 'Borrador: solo tú lo ves.',
  pending: 'En revisión: la admin lo publicará cuando lo apruebe.',
  published: 'Publicado. Si guardas cambios, el post sale del aire y vuelve a revisión hasta que la admin los apruebe.',
  rejected: 'Devuelto por la admin. Ajústalo y vuelve a enviarlo a revisión.',
};

export function PostEditor({ post, isAdmin }: Props) {
  const router = useRouter();
  const [id, setId] = useState(post?.id);
  const [title, setTitle] = useState(post?.title ?? '');
  const [description, setDescription] = useState(post?.description ?? '');
  const [category, setCategory] = useState(post?.category ?? CATEGORIES[0].id);
  const [tags, setTags] = useState((post?.tags ?? []).join(', '));
  const [cover, setCover] = useState(post?.cover ?? '');
  const [body, setBody] = useState(post?.body ?? '');
  const [tab, setTab] = useState<'write' | 'preview'>('write');
  const [pending, setPending] = useState(false);
  const [error, setError] = useState('');
  const [message, setMessage] = useState('');
  const bodyRef = useRef<HTMLTextAreaElement>(null);

  // Inserta la imagen subida como Markdown donde estaba el cursor.
  function insertImage(url: string) {
    const markdown = `![Descripción de la imagen](${url})`;
    const el = bodyRef.current;
    const start = el?.selectionStart ?? body.length;
    const end = el?.selectionEnd ?? body.length;
    const prefix = start > 0 && body[start - 1] !== '\n' ? '\n\n' : '';
    const next = `${body.slice(0, start)}${prefix}${markdown}\n\n${body.slice(end)}`;
    setBody(next);
    setTab('write');
    setError('');
  }

  const statusNote = !post
    ? null
    : isAdmin && post.status === 'published'
      ? 'Publicado. "Publicar" guarda los cambios sin sacarlo del aire; "Guardar borrador" lo despublica.'
      : STATUS_NOTE[post.status];

  async function save(action: 'draft' | 'submit' | 'publish') {
    setPending(true);
    setError('');
    setMessage('');
    const res = await fetch(id ? `/api/posts/${id}` : '/api/posts', {
      method: id ? 'PATCH' : 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({
        action,
        title,
        description,
        body,
        category,
        cover,
        tags: tags
          .split(',')
          .map((t) => t.trim())
          .filter(Boolean),
      }),
    }).catch(() => null);
    setPending(false);

    const data = (await res?.json().catch(() => null)) as { id?: string; slug?: string; error?: string } | null;
    if (!res?.ok || !data?.id) {
      setError(data?.error ?? 'No pudimos guardar el post. Intenta de nuevo.');
      return;
    }
    if (action === 'publish') return router.push(`/posts/${data.slug}`);
    if (action === 'submit') return router.push('/me?submitted=1');
    setMessage('Borrador guardado.');
    if (!id) {
      setId(data.id);
      router.replace(`/write/${data.id}`);
    }
  }

  return (
    <form className="panel form-grid" onSubmit={(e) => e.preventDefault()}>
      {statusNote && (
        <div className="notice">
          {statusNote}
          {post?.status === 'rejected' && post.reviewNote && (
            <>
              {' '}
              <strong>Nota:</strong> {post.reviewNote}
            </>
          )}
        </div>
      )}
      <FormNotice error={error} message={message} />

      <div className="field">
        <label className="field__label" htmlFor="title">
          Título
        </label>
        <input
          id="title"
          className="input"
          value={title}
          onChange={(e) => setTitle(e.target.value)}
          maxLength={160}
          required
          style={{ fontFamily: 'var(--font-display)', fontWeight: 700, fontSize: '1.25rem' }}
        />
      </div>
      <div className="field">
        <label className="field__label" htmlFor="description">
          Descripción
        </label>
        <textarea
          id="description"
          className="input"
          rows={2}
          value={description}
          onChange={(e) => setDescription(e.target.value)}
          maxLength={300}
          required
        />
        <span className="field__hint">Aparece en las tarjetas y bajo el título. {description.length}/300</span>
      </div>
      <div className="form-grid form-grid--2">
        <div className="field">
          <label className="field__label" htmlFor="category">
            Categoría
          </label>
          <select id="category" className="input" value={category} onChange={(e) => setCategory(e.target.value)}>
            {CATEGORIES.map((c) => (
              <option key={c.id} value={c.id}>
                {c.name}
              </option>
            ))}
          </select>
        </div>
        <div className="field">
          <label className="field__label" htmlFor="tags">
            Tags
          </label>
          <input
            id="tags"
            className="input"
            value={tags}
            onChange={(e) => setTags(e.target.value)}
            placeholder="PWA, Offline-first, Django"
          />
          <span className="field__hint">Separados por coma. Máximo 8.</span>
        </div>
      </div>
      <div className="field">
        <label className="field__label" htmlFor="cover">
          Portada (opcional)
        </label>
        <div style={{ display: 'flex', gap: '8px', flexWrap: 'wrap' }}>
          <input
            id="cover"
            className="input"
            value={cover}
            onChange={(e) => setCover(e.target.value)}
            placeholder="https://… o /images/…"
            style={{ flex: 1, minWidth: '220px' }}
          />
          <ImageUpload
            kind="cover"
            label="Subir imagen"
            onUploaded={(url) => {
              setCover(url);
              setError('');
            }}
            onError={setError}
          />
          {cover && (
            <button type="button" className="comment__action" onClick={() => setCover('')}>
              Quitar
            </button>
          )}
        </div>
        <span className="field__hint">
          JPG, PNG, WebP o GIF, hasta 4 MB. Sin portada se usa el arte geométrico del blog.
        </span>
      </div>

      <div className="field">
        <div className="auth__row">
          <span className="field__label">Contenido</span>
          <div className="editor-tabs">
            <ImageUpload
              kind="inline"
              label="Insertar imagen"
              onUploaded={insertImage}
              onError={setError}
              className="chip"
            />
            <button type="button" className={`chip ${tab === 'write' ? 'active' : ''}`} onClick={() => setTab('write')}>
              Escribir
            </button>
            <button
              type="button"
              className={`chip ${tab === 'preview' ? 'active' : ''}`}
              onClick={() => setTab('preview')}
            >
              Vista previa
            </button>
          </div>
        </div>
        {tab === 'write' ? (
          <textarea
            id="body"
            ref={bodyRef}
            aria-label="Contenido en Markdown"
            className="input input--mono"
            rows={24}
            value={body}
            onChange={(e) => setBody(e.target.value)}
            placeholder={
              '## Un subtítulo\n\nEscribe en Markdown: **negrita**, `código`, listas, tablas, imágenes y bloques de código.'
            }
          />
        ) : (
          <div className="editor-preview">
            <div className="prose">
              <MarkdownBody source={body || '_Nada que mostrar todavía._'} />
            </div>
          </div>
        )}
        <span className="field__hint">
          Markdown con tablas (GFM). Los encabezados ## y ### arman la tabla de contenidos.
        </span>
      </div>

      <div className="form-actions">
        <button type="button" className="btn-secondary" disabled={pending} onClick={() => save('draft')}>
          Guardar borrador
        </button>
        {isAdmin ? (
          <button type="button" className="btn-primary" disabled={pending} onClick={() => save('publish')}>
            Publicar
          </button>
        ) : (
          <button type="button" className="btn-primary" disabled={pending} onClick={() => save('submit')}>
            Enviar a revisión
          </button>
        )}
      </div>
    </form>
  );
}
