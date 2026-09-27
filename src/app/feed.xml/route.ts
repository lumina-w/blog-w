import { db } from '@/lib/db';

export const dynamic = 'force-dynamic';

export async function GET() {
  let posts: { title: string; slug: string; description: string; publishedAt: Date | null; createdAt: Date }[] = [];
  try {
    posts = await db.post.findMany({ where: { status: 'published' }, orderBy: { publishedAt: 'desc' }, take: 50 });
  } catch {
    // Return an empty valid feed until the production database is configured.
  }
  const siteUrl = process.env.NEXTAUTH_URL ?? 'https://blog.luminaw.co';
  const xml = `<?xml version="1.0" encoding="UTF-8"?>
<rss version="2.0"><channel><title>Blog Lúmina W</title><link>${siteUrl}</link><description>Ideas sobre desarrollo de software, SaaS, seguridad y producto.</description>${posts.map((post) => `<item><title>${escapeXml(post.title)}</title><link>${siteUrl}/posts/${post.slug}</link><guid>${siteUrl}/posts/${post.slug}</guid><description>${escapeXml(post.description)}</description><pubDate>${new Date(post.publishedAt ?? post.createdAt).toUTCString()}</pubDate></item>`).join('')}</channel></rss>`;
  return new Response(xml, { headers: { 'Content-Type': 'application/rss+xml; charset=utf-8', 'Cache-Control': 's-maxage=3600, stale-while-revalidate=86400' } });
}

function escapeXml(value: string) {
  return value.replace(/[<>&'\"]/g, (character) => ({ '<': '&lt;', '>': '&gt;', '&': '&amp;', "'": '&apos;', '"': '&quot;' })[character] ?? character);
}
