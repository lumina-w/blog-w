import type { MetadataRoute } from 'next';

import { LOCALES, type Locale } from '@/i18n/config';
import { absoluteUrl } from '@/i18n/server';
import { CATEGORIES } from '@/lib/categories';
import { db } from '@/lib/db';
import { publishedWhere } from '@/lib/posts';

// Se arma con los posts publicados de cada request; sin esto `next build`
// intentaría consultar la base.
export const dynamic = 'force-dynamic';

type Entry = MetadataRoute.Sitemap[number];
type Meta = Pick<Entry, 'lastModified' | 'changeFrequency' | 'priority'>;

/** Una entrada por idioma para una página que tiene la misma ruta interna en los dos. */
function pageEntries(internalPath: string, meta: Meta, locales: readonly Locale[] = LOCALES): MetadataRoute.Sitemap {
  const languages = Object.fromEntries(locales.map((l) => [l, absoluteUrl(internalPath, l)]));
  return locales.map((l) => ({ url: absoluteUrl(internalPath, l), ...meta, alternates: { languages } }));
}

export default async function sitemap(): Promise<MetadataRoute.Sitemap> {
  const [posts, authors] = await Promise.all([
    db.post.findMany({
      where: publishedWhere,
      select: { id: true, lang: true, slug: true, updatedAt: true, translationOfId: true },
    }),
    db.user.findMany({
      where: { posts: { some: publishedWhere } },
      select: {
        username: true,
        updatedAt: true,
        posts: { where: publishedWhere, select: { lang: true }, distinct: ['lang'] },
      },
    }),
  ]);

  // Versiones publicadas de cada post (original + traducción), por id de interacción.
  const versions = new Map<string, typeof posts>();
  for (const post of posts) {
    const key = post.translationOfId ?? post.id;
    versions.set(key, [...(versions.get(key) ?? []), post]);
  }

  const postEntries: MetadataRoute.Sitemap = posts.flatMap((post) => {
    if (!LOCALES.includes(post.lang as Locale)) return [];
    const group = versions.get(post.translationOfId ?? post.id) ?? [post];
    const languages = Object.fromEntries(
      group
        .filter((v) => LOCALES.includes(v.lang as Locale))
        .map((v) => [v.lang, absoluteUrl(`/posts/${v.slug}`, v.lang as Locale)]),
    );
    const entry: Entry = {
      url: absoluteUrl(`/posts/${post.slug}`, post.lang as Locale),
      lastModified: post.updatedAt,
      changeFrequency: 'monthly',
      priority: 0.8,
    };
    return [Object.keys(languages).length > 1 ? { ...entry, alternates: { languages } } : entry];
  });

  const authorEntries: MetadataRoute.Sitemap = authors.flatMap((a) => {
    const locales = LOCALES.filter((l) => a.posts.some((p) => p.lang === l));
    return pageEntries(
      `/profile/${a.username}`,
      { lastModified: a.updatedAt, changeFrequency: 'monthly', priority: 0.4 },
      locales,
    );
  });

  return [
    ...pageEntries('/', { lastModified: new Date(), changeFrequency: 'weekly', priority: 1 }),
    ...CATEGORIES.flatMap((c) => pageEntries(`/category/${c.slug}`, { changeFrequency: 'weekly', priority: 0.6 })),
    ...pageEntries('/products', { changeFrequency: 'monthly', priority: 0.5 }),
    ...['/privacy', '/terms'].flatMap((path) => pageEntries(path, { changeFrequency: 'yearly', priority: 0.2 })),
    ...postEntries,
    ...authorEntries,
  ];
}
