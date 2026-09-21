import { getServerSession } from 'next-auth';
import { NextRequest, NextResponse } from 'next/server';

import { authOptions } from '@/lib/auth';
import { db, publicAuthorSelect } from '@/lib/db';

export async function GET(_request: NextRequest, { params }: { params: Promise<{ id: string }> }) {
  const { id } = await params;
  const post = await db.post.findUnique({
    where: { id },
    include: { author: { select: publicAuthorSelect } },
  });
  if (!post) return NextResponse.json({ error: 'not found' }, { status: 404 });
  return NextResponse.json(post);
}

export async function PATCH(request: NextRequest, { params }: { params: Promise<{ id: string }> }) {
  const session = await getServerSession(authOptions);
  if (!session) return NextResponse.json({ error: 'unauthorized' }, { status: 401 });

  const { id } = await params;
  const post = await db.post.findUnique({ where: { id } });
  if (!post) return NextResponse.json({ error: 'not found' }, { status: 404 });
  if (post.authorId !== session.user.id) return NextResponse.json({ error: 'forbidden' }, { status: 403 });

  const body = await request.json();
  // Whitelist explícito: nunca spread del body crudo hacia `data`, para que
  // no se pueda reasignar `authorId`, `slug` o `id` desde el cliente.
  const { title, description, body: content, cover, category, status } = body;
  const wasPublished = post.status === 'published';
  const willBePublished = status === 'published';

  const updated = await db.post.update({
    where: { id },
    data: {
      ...(title !== undefined && { title }),
      ...(description !== undefined && { description }),
      ...(content !== undefined && { body: content }),
      ...(cover !== undefined && { cover }),
      ...(category !== undefined && { category }),
      ...(status !== undefined && { status: status === 'published' ? 'published' : 'draft' }),
      publishedAt: !wasPublished && willBePublished ? new Date() : undefined,
    },
  });

  return NextResponse.json(updated);
}
