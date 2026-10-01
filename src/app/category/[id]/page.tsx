import type { Metadata } from 'next';
import { notFound } from 'next/navigation';

import { CategoryFeed } from '@/components/CategoryFeed';
import { Newsletter } from '@/components/Newsletter';
import { pluralize } from '@/i18n/format';
import { localizedMetadata } from '@/i18n/seo';
import { getT } from '@/i18n/server';
import { getCategoryBySlug, parseCategorySort } from '@/lib/categories';
import { paginate, parsePage } from '@/lib/pagination';
import { getCategoryStats, getPublishedPosts, getPublishedPostsByLength } from '@/lib/posts';

type Params = Promise<{ id: string }>;
type SearchParams = Promise<{ page?: string; sort?: string }>;

export async function generateMetadata({ params }: { params: Params }): Promise<Metadata> {
  const { t, locale } = await getT();
  const cat = getCategoryBySlug((await params).id);
  if (!cat) return { title: t.home.meta.categoryNotFound };
  const copy = t.categories[cat.id];
  return { title: copy.name, description: copy.blurb, ...localizedMetadata(locale, `/category/${cat.slug}`) };
}

export default async function CategoryPage({ params, searchParams }: { params: Params; searchParams: SearchParams }) {
  const { t, locale } = await getT();
  const th = t.home.category;
  const cat = getCategoryBySlug((await params).id);
  if (!cat) notFound();
  const copy = t.categories[cat.id];
  const query = await searchParams;
  const sort = parseCategorySort(query.sort);

  const stats = await getCategoryStats(locale, cat.id);
  const pageInfo = paginate(stats.posts, parsePage(query.page));
  if (pageInfo.outOfRange) notFound();
  const { skip, take } = pageInfo;

  const posts =
    sort === 'long-read'
      ? await getPublishedPostsByLength(locale, cat.id, skip, take)
      : await getPublishedPosts(
          locale,
          { category: cat.id },
          {
            skip,
            take,
            orderBy:
              sort === 'popular' ? [{ likes: { _count: 'desc' } }, { publishedAt: 'desc' }] : { publishedAt: 'desc' },
          },
        );

  return (
    <>
      <section className="section-hero">
        <div className="container">
          <div className="section-hero__kicker">{th.kicker}</div>
          <h1 className="section-hero__h">{copy.name}.</h1>
          <p className="section-hero__sub">{copy.blurb}</p>
          <div className="section-hero__meta">
            <span>
              <strong>{stats.posts}</strong> {pluralize(th.posts, stats.posts)}
            </span>
            <span>
              <strong>{stats.authors}</strong> {pluralize(th.authors, stats.authors)}
            </span>
            <span>
              <strong>{stats.minutes}</strong> {pluralize(th.minutes, stats.minutes)}
            </span>
          </div>
        </div>
      </section>

      <CategoryFeed
        posts={posts}
        basePath={`/category/${cat.slug}`}
        sort={sort}
        page={pageInfo.page}
        totalPages={pageInfo.totalPages}
      />

      <Newsletter />
    </>
  );
}
