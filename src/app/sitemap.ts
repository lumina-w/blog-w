import type { MetadataRoute } from 'next';

import { CATEGORIES } from '@/lib/categories';
import { db } from '@/lib/db';
import { publishedWhere } from '@/lib/posts';
import { SITE_URL } from '@/lib/site';

// Se arma con los posts publicados de cada request; sin esto `next build`
// intentaría consultar la base.
export const dynamic = 'force-dynamic';

export default async function sitemap(): Promise<MetadataRoute.Sitemap> {
  const [posts, authors] = await Promise.all([
    db.post.findMany({ where: publishedWhere, select: { slug: true, updatedAt: true } }),
    db.user.findMany({
      where: { posts: { some: publishedWhere } },
      select: { username: true, updatedAt: true },
    }),
  ]);

  return [
    { url: SITE_URL, lastModified: new Date(), changeFrequency: 'weekly', priority: 1 },
    ...CATEGORIES.map((c) => ({
      url: `${SITE_URL}/category/${c.id}`,
      changeFrequency: 'weekly' as const,
      priority: 0.6,
    })),
    ...['privacidad', 'terminos'].map((slug) => ({
      url: `${SITE_URL}/${slug}`,
      changeFrequency: 'yearly' as const,
      priority: 0.2,
    })),
    ...posts.map((p) => ({
      url: `${SITE_URL}/posts/${p.slug}`,
      lastModified: p.updatedAt,
      changeFrequency: 'monthly' as const,
      priority: 0.8,
    })),
    ...authors.map((a) => ({
      url: `${SITE_URL}/profile/${a.username}`,
      lastModified: a.updatedAt,
      changeFrequency: 'monthly' as const,
      priority: 0.4,
    })),
  ];
}
