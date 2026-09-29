'use client';

import Link from 'next/link';
import { useState } from 'react';

import { IconArrowRight } from '@/components/icons';
import { PostCard } from '@/components/PostCard';
import { PostRow } from '@/components/PostRow';
import { CATEGORIES } from '@/lib/categories';
import type { PostSummary } from '@/lib/posts';

/** Filtro por categoría + "Últimos posts" + "Más en el archivo" del home. */
export function HomeFeed({ all, rest }: { all: PostSummary[]; rest: PostSummary[] }) {
  const [activeCat, setActiveCat] = useState<string>('all');
  const filtered = activeCat === 'all' ? rest : rest.filter((p) => p.category === activeCat);
  const recent = filtered.slice(0, 6);
  const more = filtered.slice(6);

  return (
    <>
      <div className="filterbar">
        <div className="container filterbar__inner">
          <span className="filterbar__label">Filtrar</span>
          <button className={`chip ${activeCat === 'all' ? 'active' : ''}`} onClick={() => setActiveCat('all')}>
            Todos <span className="chip__count">{all.length}</span>
          </button>
          {CATEGORIES.map((c) => (
            <button
              key={c.id}
              className={`chip ${activeCat === c.id ? 'active' : ''}`}
              onClick={() => setActiveCat(c.id)}
            >
              {c.name} <span className="chip__count">{all.filter((p) => p.category === c.id).length}</span>
            </button>
          ))}
          <div className="filterbar__right">
            <Link className="chip plain" href={`/category/${activeCat === 'all' ? CATEGORIES[0].id : activeCat}`}>
              <IconArrowRight size={13} stroke={2} /> Ver categoría
            </Link>
          </div>
        </div>
      </div>

      <section className="section">
        <div className="container">
          <div className="sect-head">
            <div>
              <h2>Últimos posts</h2>
              <p className="sect-head__lead">Lo más reciente del blog. Sin orden curado más allá de la fecha.</p>
            </div>
            <span className="meta">{filtered.length} resultados</span>
          </div>
          {recent.length > 0 ? (
            <div className="grid">
              {recent.map((p, i) => (
                <PostCard key={p.id} post={p} size={i === 0 ? 'lg' : 'default'} />
              ))}
            </div>
          ) : (
            <p className="empty">Todavía no hay posts en esta categoría.</p>
          )}
        </div>
      </section>

      {more.length > 0 && (
        <section className="section section--tight" style={{ borderTop: '1px solid var(--border-base)' }}>
          <div className="container">
            <div className="sect-head">
              <div>
                <h2>Más en el archivo</h2>
                <p className="sect-head__lead">Posts anteriores agrupados por fecha de publicación.</p>
              </div>
            </div>
            <div className="post-list">
              {more.map((p) => (
                <PostRow key={p.id} post={p} />
              ))}
            </div>
          </div>
        </section>
      )}
    </>
  );
}
