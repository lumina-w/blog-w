import { NextRequest, NextResponse } from 'next/server';

import { getCategory } from '@/lib/categories';
import { db } from '@/lib/db';
import { searchWhere } from '@/lib/search';

export async function GET(request: NextRequest) {
  const q = (request.nextUrl.searchParams.get('q') ?? '').slice(0, 100);
  const limit = Math.min(Number(request.nextUrl.searchParams.get('limit')) || 8, 20);

  const posts = await db.post.findMany({
    where: searchWhere(q),
    orderBy: { publishedAt: 'desc' },
    take: q.trim() ? limit : 6,
    select: { slug: true, title: true, category: true },
  });

  return NextResponse.json(
    posts.map((p) => ({ slug: p.slug, title: p.title, categoryName: getCategory(p.category)?.name ?? p.category })),
  );
}
