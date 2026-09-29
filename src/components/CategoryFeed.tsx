'use client';

import { useMemo, useState } from 'react';

import { IconGrid, IconList } from '@/components/icons';
import { PostCard } from '@/components/PostCard';
import { PostRow } from '@/components/PostRow';
import type { PostSummary } from '@/lib/posts';

type Sort = 'recent' | 'popular' | 'read';

export function CategoryFeed({ posts }: { posts: PostSummary[] }) {
  const [view, setView] = useState<'grid' | 'list'>('grid');
  const [sort, setSort] = useState<Sort>('recent');

  const sorted = useMemo(() => {
    const arr = [...posts];
    if (sort === 'recent') arr.sort((a, b) => b.date.localeCompare(a.date));
    if (sort === 'popular') arr.sort((a, b) => b.likes - a.likes);
    if (sort === 'read') arr.sort((a, b) => b.readMinutes - a.readMinutes);
    return arr;
  }, [posts, sort]);

  return (
    <>
      <div className="filterbar">
        <div className="container filterbar__inner">
          <span className="filterbar__label">Ordenar</span>
          <button className={`chip ${sort === 'recent' ? 'active' : ''}`} onClick={() => setSort('recent')}>
            Recientes
          </button>
          <button className={`chip ${sort === 'popular' ? 'active' : ''}`} onClick={() => setSort('popular')}>
            Más leídos
          </button>
          <button className={`chip ${sort === 'read' ? 'active' : ''}`} onClick={() => setSort('read')}>
            Lectura larga
          </button>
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
          {sorted.length === 0 ? (
            <p className="empty">Todavía no hay posts en esta categoría.</p>
          ) : view === 'grid' ? (
            <div className="grid">
              {sorted.map((p) => (
                <PostCard key={p.id} post={p} />
              ))}
            </div>
          ) : (
            <div className="post-list">
              {sorted.map((p) => (
                <PostRow key={p.id} post={p} />
              ))}
            </div>
          )}
        </div>
      </section>
    </>
  );
}
