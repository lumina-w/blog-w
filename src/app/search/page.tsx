import type { Metadata } from 'next';
import Link from 'next/link';

import { SearchBar } from '@/components/SearchBar';
import { PostRow } from '@/components/PostRow';
import { CATEGORIES } from '@/lib/categories';
import { db } from '@/lib/db';
import { summaryInclude, toSummary } from '@/lib/posts';
import { searchWhere } from '@/lib/search';

export const metadata: Metadata = { title: 'Búsqueda', robots: { index: false } };

export default async function SearchPage({ searchParams }: { searchParams: Promise<{ q?: string }> }) {
  const q = ((await searchParams).q ?? '').slice(0, 100);
  const ql = q.trim();
  const results = ql
    ? (
        await db.post.findMany({ where: searchWhere(ql), orderBy: { publishedAt: 'desc' }, include: summaryInclude })
      ).map(toSummary)
    : [];

  return (
    <>
      <section className="section-hero">
        <div className="container">
          <div className="section-hero__kicker">Búsqueda</div>
          <h1 className="section-hero__h">
            Encuentra lo que <em>buscas</em>.
          </h1>
          <p className="section-hero__sub">
            Busca por título, contenido, tags o autor. Atajo:{' '}
            <kbd
              style={{
                fontFamily: 'ui-monospace, monospace',
                padding: '2px 6px',
                background: 'var(--bg-soft)',
                border: '1px solid var(--border-base)',
              }}
            >
              ⌘K
            </kbd>
          </p>
          <div style={{ marginTop: '32px' }}>
            <SearchBar initialQuery={q} />
            <div className="search-page__count">
              {ql ? `${results.length} resultados para "${q}"` : 'Escribe para buscar.'}
            </div>
          </div>
        </div>
      </section>

      <section className="section">
        <div className="container">
          {ql && results.length === 0 && (
            <div style={{ textAlign: 'center', padding: '48px 0' }}>
              <div
                style={{
                  fontFamily: 'var(--font-display)',
                  fontWeight: 800,
                  fontSize: '2rem',
                  letterSpacing: '-0.03em',
                  color: 'var(--text-primary)',
                }}
              >
                Sin resultados.
              </div>
              <p style={{ marginTop: '12px', color: 'var(--text-muted)' }}>
                Prueba con palabras más cortas o ve a una categoría.
              </p>
              <div style={{ display: 'flex', gap: '8px', justifyContent: 'center', marginTop: '24px', flexWrap: 'wrap' }}>
                {CATEGORIES.map((c) => (
                  <Link key={c.id} className="tag tag--ghost" href={`/category/${c.slug}`}>
                    {c.name}
                  </Link>
                ))}
              </div>
            </div>
          )}
          {results.length > 0 && (
            <div className="post-list">
              {results.map((p) => (
                <PostRow key={p.id} post={p} />
              ))}
            </div>
          )}
        </div>
      </section>
    </>
  );
}
