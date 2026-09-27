import type { MetadataRoute } from 'next';

import { db } from '@/lib/db';

export const dynamic = 'force-dynamic';

export default async function sitemap(): Promise<MetadataRoute.Sitemap> {
  let posts: { slug: string; updatedAt: Date }[] = [];
  try {
    posts = await db.post.findMany({ where: { status: 'published' }, select: { slug: true, updatedAt: true } });
  } catch {
    // The base URL still lets previews build when no database is configured.
  }
  return [
    { url: 'https://blog.luminaw.co', lastModified: new Date() },
    ...posts.map((post) => ({ url: `https://blog.luminaw.co/posts/${post.slug}`, lastModified: post.updatedAt })),
  ];
}
