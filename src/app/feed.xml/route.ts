import { getT, absoluteUrl } from '@/i18n/server';
import { getPublishedPosts } from '@/lib/posts';
import { SITE } from '@/lib/site';

export const dynamic = 'force-dynamic';

const FEED_LANGUAGE = { es: 'es-CO', en: 'en' } as const;

function xml(value: string): string {
  return value.replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;').replace(/"/g, '&quot;');
}

/** Feed del idioma del request: el middleware reescribe `/en/feed.xml` a esta ruta con `x-lang=en`. */
export async function GET() {
  const { t, locale } = await getT();
  const posts = await getPublishedPosts(locale, {}, { take: 30 });
  const items = posts
    .map((p) => {
      const url = absoluteUrl(`/posts/${p.slug}`, locale);
      return `    <item>
      <title>${xml(p.title)}</title>
      <link>${xml(url)}</link>
      <guid isPermaLink="true">${xml(url)}</guid>
      <description>${xml(p.excerpt)}</description>
      <category>${xml(p.categoryName)}</category>
      <dc:creator>${xml(p.author.name)}</dc:creator>
      <pubDate>${new Date(p.date).toUTCString()}</pubDate>
    </item>`;
    })
    .join('\n');

  const body = `<?xml version="1.0" encoding="UTF-8"?>
<rss version="2.0" xmlns:dc="http://purl.org/dc/elements/1.1/" xmlns:atom="http://www.w3.org/2005/Atom">
  <channel>
    <title>${xml(`${SITE.name} · ${SITE.brand}`)}</title>
    <link>${xml(absoluteUrl('/', locale))}</link>
    <description>${xml(t.seo.siteDescription)}</description>
    <language>${FEED_LANGUAGE[locale]}</language>
    <atom:link href="${xml(absoluteUrl('/feed.xml', locale))}" rel="self" type="application/rss+xml" />
${items}
  </channel>
</rss>`;

  return new Response(body, {
    headers: {
      'Content-Type': 'application/rss+xml; charset=utf-8',
      'Cache-Control': 's-maxage=3600, stale-while-revalidate=86400',
    },
  });
}
