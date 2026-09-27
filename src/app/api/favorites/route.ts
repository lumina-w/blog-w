import { getServerSession } from 'next-auth';
import { NextRequest, NextResponse } from 'next/server';

import { authOptions } from '@/lib/auth';
import { sendFavoriteNotification } from '@/lib/brevo';
import { db } from '@/lib/db';
import { consumeRateLimit } from '@/lib/rate-limit';

export async function POST(request: NextRequest) {
  const session = await getServerSession(authOptions);
  if (!session) return NextResponse.json({ error: 'unauthorized' }, { status: 401 });
  if (!(await consumeRateLimit(`favorite:user:${session.user.id}`, 30, 60 * 60 * 1000)).allowed) {
    return NextResponse.json({ error: 'demasiadas solicitudes' }, { status: 429 });
  }

  const { postId } = await request.json();
  const post = await db.post.findUnique({
    where: { id: postId },
    include: { author: { select: { email: true } } },
  });
  if (!post) return NextResponse.json({ error: 'not found' }, { status: 404 });

  const favorite = await db.favorite.create({
    data: { postId, userId: session.user.id },
  });

  await db.notification.create({
    data: { userId: post.authorId, type: 'favorite', referenceId: favorite.id },
  });

  if (post.authorId !== session.user.id) {
    await sendFavoriteNotification({
      to: post.author.email,
      fanName: session.user.name ?? 'Alguien',
      postSlug: post.slug,
      postTitle: post.title,
    });
  }

  return NextResponse.json(favorite, { status: 201 });
}

export async function DELETE(request: NextRequest) {
  const session = await getServerSession(authOptions);
  if (!session) return NextResponse.json({ error: 'unauthorized' }, { status: 401 });

  const { postId } = await request.json();
  await db.favorite.delete({
    where: { userId_postId: { userId: session.user.id, postId } },
  });

  return NextResponse.json({ ok: true });
}
