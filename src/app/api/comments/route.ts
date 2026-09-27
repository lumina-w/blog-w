import { getServerSession } from 'next-auth';
import { NextRequest, NextResponse } from 'next/server';

import { authOptions } from '@/lib/auth';
import { sendReplyNotification } from '@/lib/brevo';
import { db, publicAuthorSelect } from '@/lib/db';
import { moderateComment } from '@/lib/moderation';
import { consumeRateLimit } from '@/lib/rate-limit';

export async function POST(request: NextRequest) {
  const session = await getServerSession(authOptions);
  if (!session) return NextResponse.json({ error: 'unauthorized' }, { status: 401 });

  const rate = await consumeRateLimit(`comment:user:${session.user.id}`, 10, 60 * 60 * 1000);
  if (!rate.allowed) return NextResponse.json({ error: 'demasiados comentarios, inténtalo más tarde' }, { status: 429 });

  const { postId, parentId, body } = await request.json();
  if (!postId || typeof body !== 'string' || !body.trim() || body.length > 2000) {
    return NextResponse.json({ error: 'campos inválidos' }, { status: 400 });
  }
  const moderation = moderateComment(body.trim());

  const comment = await db.comment.create({
    data: { postId, parentId: parentId ?? null, body: body.trim(), authorId: session.user.id, status: moderation.status, moderationReason: moderation.reason },
    include: { author: { select: publicAuthorSelect }, post: true },
  });

  const parentComment = parentId ? await db.comment.findUnique({ where: { id: parentId } }) : null;
  if (moderation.status === 'pending') return NextResponse.json({ ...comment, notificationPending: true }, { status: 202 });

  const recipientId = parentComment?.authorId ?? comment.post.authorId;

  await db.notification.create({
    data: { userId: recipientId, type: 'reply', referenceId: comment.id },
  });

  const recipient = await db.user.findUnique({
    where: { id: recipientId },
    select: { id: true, email: true },
  });

  if (recipient && recipient.id !== session.user.id) {
    await sendReplyNotification({
      to: recipient.email,
      replierName: session.user.name ?? 'Alguien',
      postSlug: comment.post.slug,
      postTitle: comment.post.title,
    });
  }

  return NextResponse.json(comment, { status: 201 });
}
