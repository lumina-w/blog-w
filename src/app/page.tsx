import Link from 'next/link';
import { notFound } from 'next/navigation';

import { Byline } from '@/components/Byline';
import { CoverArt } from '@/components/CoverArt';
import { HomeFeed } from '@/components/HomeFeed';
import { IconArrowRight } from '@/components/icons';
import { JsonLd } from '@/components/JsonLd';
import { Newsletter } from '@/components/Newsletter';
import { CATEGORIES, getCategoryBySlug } from '@/lib/categories';
import { fmtDateLong } from '@/lib/format';
import { paginate, parsePage } from '@/lib/pagination';
import {
  countPublishedPosts,
  getCategoryCounts,
  getFeaturedPost,
  getPublishedAuthors,
  getPublishedPosts,
} from '@/lib/posts';
import { SITE, SITE_URL } from '@/lib/site';

type SearchParams = Promise<{ page?: string; category?: string }>;

export default async function HomePage({ searchParams }: { searchParams: SearchParams }) {
  const params = await searchParams;
  const activeCat = getCategoryBySlug(params.category ?? '')?.id ?? 'all';

  const [featured, counts, authors] = await Promise.all([
    getFeaturedPost(),
    getCategoryCounts(),
    getPublishedAuthors(),
  ]);
  const totalAll = Object.values(counts).reduce((sum, n) => sum + n, 0);

  // El destacado encabeza la primera página; el resto del listado (filtrado y
  // paginado en la base) no lo repite.
  const where = {
    ...(featured ? { id: { not: featured.id } } : {}),
    ...(activeCat !== 'all' ? { category: activeCat } : {}),
  };
  const total = await countPublishedPosts(where);
  const pageInfo = paginate(total, parsePage(params.page));
  if (pageInfo.outOfRange) notFound();
  const posts = await getPublishedPosts(where, { skip: pageInfo.skip, take: pageInfo.take });

  return (
    <>
      <JsonLd
        data={{
          '@context': 'https://schema.org',
          '@type': 'Blog',
          name: `${SITE.name} · ${SITE.brand}`,
          description: SITE.description,
          url: SITE_URL,
          inLanguage: 'es',
          publisher: { '@type': 'Organization', name: SITE.brand, url: SITE.mainSite },
        }}
      />
      <section className="home-hero">
        <div className="container home-hero__inner">
          <div className="home-hero__kicker">
            <span>Blog W</span>
            <span>·</span>
            <span>Desde Medellín, por Lúmina W</span>
          </div>
          <h1 className="home-hero__h">
            Construimos software. <em>Aquí contamos cómo.</em>
          </h1>
          <p className="home-hero__sub">
            IA, diseño y desarrollo de producto desde adentro de Lúmina W. Lo que construimos, lo que rompemos y lo que
            descubrimos. Sin filtro corporativo.
          </p>
          <div className="home-hero__bottom">
            <div className="home-hero__count">
              {totalAll}
              <small>
                {totalAll === 1 ? 'post publicado' : 'posts publicados'} · {authors.length}{' '}
                {authors.length === 1 ? 'autor' : 'autores'}
              </small>
            </div>
            <div className="eyebrow-row" style={{ gap: '8px', flexWrap: 'wrap' }}>
              {CATEGORIES.map((c) => (
                <Link key={c.id} className="tag tag--ghost" href={`/category/${c.slug}`}>
                  {c.name}
                </Link>
              ))}
            </div>
          </div>
        </div>
      </section>

      {featured ? (
        <>
          {pageInfo.page === 1 && (
            <section className="featured">
              <div className="featured__grid">
                <Link className="featured__cover" href={`/posts/${featured.slug}`} aria-label={featured.title}>
                  <CoverArt cover={featured.coverArt} image={featured.cover} alt={featured.title} />
                </Link>
                <div className="featured__copy">
                  <div className="eyebrow-row" style={{ gap: '10px' }}>
                    <span className="tag tag--solid">Destacado</span>
                    <span className="meta">
                      {fmtDateLong(featured.date)} · {featured.readMinutes} min
                    </span>
                  </div>
                  <h2>
                    <Link href={`/posts/${featured.slug}`}>{featured.title}</Link>
                  </h2>
                  <p className="featured__excerpt">{featured.excerpt}</p>
                  <div className="featured__byline">
                    <Byline author={featured.author} size="lg" />
                  </div>
                  <Link className="featured__cta" href={`/posts/${featured.slug}`}>
                    Leer el artículo <IconArrowRight size={14} stroke={2} />
                  </Link>
                </div>
              </div>
            </section>
          )}
          <HomeFeed
            posts={posts}
            total={total}
            counts={counts}
            totalAll={totalAll}
            activeCat={activeCat}
            page={pageInfo.page}
            totalPages={pageInfo.totalPages}
          />
        </>
      ) : (
        <section className="section">
          <div className="container">
            <div className="sect-head">
              <div>
                <h2>Pronto habrá posts aquí.</h2>
                <p className="sect-head__lead">Vuelve en unos días.</p>
              </div>
            </div>
          </div>
        </section>
      )}

      <Newsletter />
    </>
  );
}
