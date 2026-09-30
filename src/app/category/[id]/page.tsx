import type { Metadata } from 'next';
import { notFound } from 'next/navigation';

import { CategoryFeed } from '@/components/CategoryFeed';
import { Newsletter } from '@/components/Newsletter';
import { getCategoryBySlug, parseCategorySort } from '@/lib/categories';
import { paginate, parsePage } from '@/lib/pagination';
import { getCategoryStats, getPublishedPosts, getPublishedPostsByLength } from '@/lib/posts';

type Params = Promise<{ id: string }>;
type SearchParams = Promise<{ page?: string; sort?: string }>;

export async function generateMetadata({ params }: { params: Params }): Promise<Metadata> {
  const cat = getCategoryBySlug((await params).id);
  return cat ? { title: cat.name, description: cat.blurb } : { title: 'Categoría no encontrada' };
}

export default async function CategoryPage({ params, searchParams }: { params: Params; searchParams: SearchParams }) {
  const cat = getCategoryBySlug((await params).id);
  if (!cat) notFound();
  const query = await searchParams;
  const sort = parseCategorySort(query.sort);

  const stats = await getCategoryStats(cat.id);
  const pageInfo = paginate(stats.posts, parsePage(query.page));
  if (pageInfo.outOfRange) notFound();
  const { skip, take } = pageInfo;

  const posts =
    sort === 'long-read'
      ? await getPublishedPostsByLength(cat.id, skip, take)
      : await getPublishedPosts(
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
          <div className="section-hero__kicker">Categoría</div>
          <h1 className="section-hero__h">{cat.name}.</h1>
          <p className="section-hero__sub">{cat.blurb}</p>
          <div className="section-hero__meta">
            <span>
              <strong>{stats.posts}</strong> {stats.posts === 1 ? 'post' : 'posts'}
            </span>
            <span>
              <strong>{stats.authors}</strong> {stats.authors === 1 ? 'autor' : 'autores'}
            </span>
            <span>
              <strong>{stats.minutes}</strong> {stats.minutes === 1 ? 'minuto' : 'minutos'} en total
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
