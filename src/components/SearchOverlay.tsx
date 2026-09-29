'use client';

import { useRouter } from 'next/navigation';
import { Fragment, useEffect, useRef, useState } from 'react';

import { IconCornerArrow, IconSearch } from '@/components/icons';

export type SearchResult = { slug: string; title: string; categoryName: string };

export function highlight(text: string, query: string) {
  const ql = query.trim().toLowerCase();
  if (!ql) return text;
  const idx = text.toLowerCase().indexOf(ql);
  if (idx < 0) return text;
  return (
    <Fragment>
      {text.slice(0, idx)}
      <mark>{text.slice(idx, idx + ql.length)}</mark>
      {text.slice(idx + ql.length)}
    </Fragment>
  );
}

export function SearchOverlay({ open, onClose }: { open: boolean; onClose: () => void }) {
  const router = useRouter();
  const [q, setQ] = useState('');
  const [results, setResults] = useState<SearchResult[]>([]);
  const [loading, setLoading] = useState(false);
  const inputRef = useRef<HTMLInputElement>(null);

  useEffect(() => {
    if (open) inputRef.current?.focus();
    else setQ('');
  }, [open]);

  useEffect(() => {
    if (!open) return;
    const onKey = (e: KeyboardEvent) => {
      if (e.key === 'Escape') onClose();
    };
    window.addEventListener('keydown', onKey);
    return () => window.removeEventListener('keydown', onKey);
  }, [open, onClose]);

  useEffect(() => {
    if (!open) return;
    const controller = new AbortController();
    const timer = setTimeout(async () => {
      setLoading(true);
      try {
        const res = await fetch(`/api/search?q=${encodeURIComponent(q.trim())}&limit=8`, {
          signal: controller.signal,
        });
        if (res.ok) setResults(await res.json());
      } catch {
        // búsqueda cancelada por una tecla nueva
      } finally {
        setLoading(false);
      }
    }, 150);
    return () => {
      clearTimeout(timer);
      controller.abort();
    };
  }, [q, open]);

  if (!open) return null;

  const ql = q.trim();
  const go = (slug: string) => {
    onClose();
    router.push(`/posts/${slug}`);
  };

  return (
    <div className="search-overlay" onClick={onClose}>
      <div
        className="search-overlay__sheet"
        onClick={(e) => e.stopPropagation()}
        role="dialog"
        aria-modal="true"
        aria-label="Buscar posts"
      >
        <div className="search-overlay__input">
          <IconSearch size={18} />
          <input
            ref={inputRef}
            type="text"
            placeholder="Busca posts, tags, autores…"
            value={q}
            onChange={(e) => setQ(e.target.value)}
            onKeyDown={(e) => {
              if (e.key === 'Enter') {
                if (results[0]) go(results[0].slug);
                else if (ql) {
                  onClose();
                  router.push(`/search?q=${encodeURIComponent(ql)}`);
                }
              }
            }}
          />
          <kbd>Esc</kbd>
        </div>
        <div className="search-overlay__results">
          {results.length === 0 ? (
            !loading && <div className="search-overlay__empty">Sin resultados para &quot;{q}&quot;.</div>
          ) : (
            <Fragment>
              <div className="search-overlay__group-label">{ql ? 'Resultados' : 'Sugeridos'}</div>
              {results.map((p) => (
                <div className="search-overlay__result" key={p.slug} onClick={() => go(p.slug)}>
                  <div className="search-overlay__result-cat">{p.categoryName}</div>
                  <div className="search-overlay__result-title">{highlight(p.title, ql)}</div>
                  <IconCornerArrow size={14} />
                </div>
              ))}
            </Fragment>
          )}
        </div>
      </div>
    </div>
  );
}
