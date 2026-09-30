import Link from 'next/link';

import { IconArrowRight } from '@/components/icons';
import { Pagination } from '@/components/Pagination';
import { PostCard } from '@/components/PostCard';
import { PostRow } from '@/components/PostRow';
import { CATEGORIES, getCategory } from '@/lib/categories';
import { pageHref } from '@/lib/pagination';
import type { PostSummary } from '@/lib/posts';

type Props = {
  /** Posts de la página actual (sin el destacado). */
  posts: PostSummary[];
  /** Posts que cumplen el filtro (sin el destacado), para el contador y la paginación. */
  total: number;
  /** Posts publicados por categoría y en total, para los chips. */
  counts: Record<string, number>;
  totalAll: number;
  activeCat: string;
  page: number;
  totalPages: number;
};

/** Filtro por categoría + "Últimos posts" + "Más en el archivo" del home. Todo por links: el filtro y la página viven en la URL. */
export function HomeFeed({ posts, total, counts, totalAll, activeCat, page, totalPages }: Props) {
  const recent = posts.slice(0, 6);
  const more = posts.slice(6);
  const activeCategory = activeCat === 'all' ? undefined : getCategory(activeCat);
  const catParam = activeCategory?.slug;

  return (
    <>
      <div className="filterbar">
        <div className="container filterbar__inner">
          <span className="filterbar__label">Filtrar</span>
          <Link
            className={`chip ${activeCat === 'all' ? 'active' : ''}`}
            href="/"
            aria-current={activeCat === 'all' ? 'true' : undefined}
          >
            Todos <span className="chip__count">{totalAll}</span>
          </Link>
          {CATEGORIES.map((c) => (
            <Link
              key={c.id}
              className={`chip ${activeCat === c.id ? 'active' : ''}`}
              href={pageHref('/', { category: c.slug }, 1)}
              aria-current={activeCat === c.id ? 'true' : undefined}
            >
              {c.name} <span className="chip__count">{counts[c.id] ?? 0}</span>
            </Link>
          ))}
          <div className="filterbar__right">
            <Link className="chip plain" href={`/category/${activeCategory?.slug ?? CATEGORIES[0].slug}`}>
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
            <span className="meta">{total} resultados</span>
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

      {totalPages > 1 && (
        <section className="section section--tight">
          <div className="container">
            <Pagination basePath="/" params={{ category: catParam }} page={page} totalPages={totalPages} />
          </div>
        </section>
      )}
    </>
  );
}
