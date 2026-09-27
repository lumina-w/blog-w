import { getServerSession } from 'next-auth';
import { NextRequest, NextResponse } from 'next/server';

import { authOptions } from '@/lib/auth';
import { sendFollowNotification } from '@/lib/brevo';
import { db } from '@/lib/db';
import { consumeRateLimit } from '@/lib/rate-limit';

export async function POST(_request: NextRequest, { params }: { params: Promise<{ userId: string }> }) {
  const session = await getServerSession(authOptions);
  if (!session) return NextResponse.json({ error: 'unauthorized' }, { status: 401 });
  if (!(await consumeRateLimit(`follow:user:${session.user.id}`, 30, 60 * 60 * 1000)).allowed) {
    return NextResponse.json({ error: 'demasiadas solicitudes' }, { status: 429 });
  }

  const { userId } = await params;
  if (userId === session.user.id) return NextResponse.json({ error: 'cannot follow yourself' }, { status: 400 });

  const following = await db.user.findUnique({ where: { id: userId }, select: { id: true, email: true } });
  if (!following) return NextResponse.json({ error: 'not found' }, { status: 404 });

  const follow = await db.follow.create({
    data: { followerId: session.user.id, followingId: userId },
  });

  await db.notification.create({
    data: { userId, type: 'follow', referenceId: follow.id },
  });

  await sendFollowNotification({
    to: following.email,
    followerName: session.user.name ?? 'Alguien',
    followerUsername: session.user.username,
  });

  return NextResponse.json(follow, { status: 201 });
}

export async function DELETE(_request: NextRequest, { params }: { params: Promise<{ userId: string }> }) {
  const session = await getServerSession(authOptions);
  if (!session) return NextResponse.json({ error: 'unauthorized' }, { status: 401 });

  const { userId } = await params;
  await db.follow.delete({
    where: { followerId_followingId: { followerId: session.user.id, followingId: userId } },
  });

  return NextResponse.json({ ok: true });
}
