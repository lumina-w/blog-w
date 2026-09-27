import { getServerSession } from 'next-auth';
import { NextRequest, NextResponse } from 'next/server';

import { authOptions } from '@/lib/auth';
import { db, publicAuthorSelect } from '@/lib/db';
import { slugify } from '@/lib/utils';
import { consumeRateLimit } from '@/lib/rate-limit';

const PAGE_SIZE = 12;

export async function GET(request: NextRequest) {
  const page = Number(request.nextUrl.searchParams.get('page') ?? '1');

  const posts = await db.post.findMany({
    where: { status: 'published' },
    orderBy: { publishedAt: 'desc' },
    include: { author: { select: publicAuthorSelect } },
    skip: (page - 1) * PAGE_SIZE,
    take: PAGE_SIZE,
  });

  return NextResponse.json(posts);
}

export async function POST(request: NextRequest) {
  const session = await getServerSession(authOptions);
  if (!session) return NextResponse.json({ error: 'unauthorized' }, { status: 401 });
  if (!(await consumeRateLimit(`post:user:${session.user.id}`, 20, 60 * 60 * 1000)).allowed) {
    return NextResponse.json({ error: 'demasiadas solicitudes' }, { status: 429 });
  }

  const { title, description, body, cover, category, status } = await request.json();
  if (!title || !description || !body || !category) {
    return NextResponse.json({ error: 'missing fields' }, { status: 400 });
  }

  const post = await db.post.create({
    data: {
      title,
      description,
      body,
      cover: cover ?? '',
      category,
      status: status === 'published' ? 'published' : 'draft',
      slug: slugify(title),
      authorId: session.user.id,
      publishedAt: status === 'published' ? new Date() : null,
    },
  });

  return NextResponse.json(post, { status: 201 });
}
