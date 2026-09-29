import { getPublishedPosts } from '@/lib/posts';
import { SITE, SITE_URL } from '@/lib/site';

export const dynamic = 'force-dynamic';

function xml(value: string): string {
  return value.replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;').replace(/"/g, '&quot;');
}

export async function GET() {
  const posts = await getPublishedPosts({}, { take: 30 });
  const items = posts
    .map(
      (p) => `    <item>
      <title>${xml(p.title)}</title>
      <link>${SITE_URL}/posts/${p.slug}</link>
      <guid isPermaLink="true">${SITE_URL}/posts/${p.slug}</guid>
      <description>${xml(p.excerpt)}</description>
      <category>${xml(p.categoryName)}</category>
      <dc:creator>${xml(p.author.name)}</dc:creator>
      <pubDate>${new Date(p.date).toUTCString()}</pubDate>
    </item>`,
    )
    .join('\n');

  const body = `<?xml version="1.0" encoding="UTF-8"?>
<rss version="2.0" xmlns:dc="http://purl.org/dc/elements/1.1/" xmlns:atom="http://www.w3.org/2005/Atom">
  <channel>
    <title>${xml(`${SITE.name} · ${SITE.brand}`)}</title>
    <link>${SITE_URL}</link>
    <description>${xml(SITE.description)}</description>
    <language>es-CO</language>
    <atom:link href="${SITE_URL}/feed.xml" rel="self" type="application/rss+xml" />
${items}
  </channel>
</rss>`;

  return new Response(body, {
    headers: { 'Content-Type': 'application/rss+xml; charset=utf-8', 'Cache-Control': 's-maxage=3600, stale-while-revalidate=86400' },
  });
}
