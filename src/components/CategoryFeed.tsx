'use client';

import Link from 'next/link';
import { useState } from 'react';

import { IconGrid, IconList } from '@/components/icons';
import { Pagination } from '@/components/Pagination';
import { PostCard } from '@/components/PostCard';
import { PostRow } from '@/components/PostRow';
import type { CategorySort } from '@/lib/categories';
import { pageHref } from '@/lib/pagination';
import type { PostSummary } from '@/lib/posts';

const SORT_LABELS: { id: CategorySort; label: string }[] = [
  { id: 'recientes', label: 'Recientes' },
  { id: 'populares', label: 'Más leídos' },
  { id: 'lectura', label: 'Lectura larga' },
];

type Props = {
  /** Posts de la página actual, ya ordenados por el server. */
  posts: PostSummary[];
  basePath: string;
  sort: CategorySort;
  page: number;
  totalPages: number;
};

/** El orden y la página viven en la URL (links); la vista grid/lista es solo presentación. */
export function CategoryFeed({ posts, basePath, sort, page, totalPages }: Props) {
  const [view, setView] = useState<'grid' | 'list'>('grid');

  return (
    <>
      <div className="filterbar">
        <div className="container filterbar__inner">
          <span className="filterbar__label">Ordenar</span>
          {SORT_LABELS.map((s) => (
            <Link
              key={s.id}
              className={`chip ${sort === s.id ? 'active' : ''}`}
              href={pageHref(basePath, { orden: s.id === 'recientes' ? undefined : s.id }, 1)}
              aria-current={sort === s.id ? 'true' : undefined}
            >
              {s.label}
            </Link>
          ))}
          <div className="filterbar__right">
            <button
              className={`chip ${view === 'grid' ? 'active' : ''}`}
              onClick={() => setView('grid')}
              aria-label="Vista grid"
              aria-pressed={view === 'grid'}
            >
              <IconGrid size={14} />
            </button>
            <button
              className={`chip ${view === 'list' ? 'active' : ''}`}
              onClick={() => setView('list')}
              aria-label="Vista lista"
              aria-pressed={view === 'list'}
            >
              <IconList size={14} />
            </button>
          </div>
        </div>
      </div>

      <section className="section">
        <div className="container">
          {posts.length === 0 ? (
            <p className="empty">Todavía no hay posts en esta categoría.</p>
          ) : view === 'grid' ? (
            <div className="grid">
              {posts.map((p) => (
                <PostCard key={p.id} post={p} />
              ))}
            </div>
          ) : (
            <div className="post-list">
              {posts.map((p) => (
                <PostRow key={p.id} post={p} />
              ))}
            </div>
          )}
          <Pagination
            basePath={basePath}
            params={{ orden: sort === 'recientes' ? undefined : sort }}
            page={page}
            totalPages={totalPages}
          />
        </div>
      </section>
    </>
  );
}
