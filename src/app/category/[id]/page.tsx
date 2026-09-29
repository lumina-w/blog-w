import type { Metadata } from 'next';
import { notFound } from 'next/navigation';

import { CategoryFeed } from '@/components/CategoryFeed';
import { Newsletter } from '@/components/Newsletter';
import { getCategory } from '@/lib/categories';
import { getPublishedPosts } from '@/lib/posts';

type Params = Promise<{ id: string }>;

export async function generateMetadata({ params }: { params: Params }): Promise<Metadata> {
  const cat = getCategory((await params).id);
  return cat ? { title: cat.name, description: cat.blurb } : { title: 'Categoría no encontrada' };
}

export default async function CategoryPage({ params }: { params: Params }) {
  const cat = getCategory((await params).id);
  if (!cat) notFound();

  const posts = await getPublishedPosts({ category: cat.id });
  const authorCount = new Set(posts.map((p) => p.author.id)).size;
  const minutes = posts.reduce((s, p) => s + p.readMinutes, 0);

  return (
    <>
      <section className="section-hero">
        <div className="container">
          <div className="section-hero__kicker">Categoría</div>
          <h1 className="section-hero__h">{cat.name}.</h1>
          <p className="section-hero__sub">{cat.blurb}</p>
          <div className="section-hero__meta">
            <span>
              <strong>{posts.length}</strong> {posts.length === 1 ? 'post' : 'posts'}
            </span>
            <span>
              <strong>{authorCount}</strong> {authorCount === 1 ? 'autor' : 'autores'}
            </span>
            <span>
              <strong>{minutes}</strong> {minutes === 1 ? 'minuto' : 'minutos'} en total
            </span>
          </div>
        </div>
      </section>

      <CategoryFeed posts={posts} />

      <Newsletter />
    </>
  );
}
