import { getServerSession } from 'next-auth';
import { NextRequest, NextResponse } from 'next/server';

import { authOptions } from '@/lib/auth';
import { sendReplyNotification } from '@/lib/brevo';
import { db, publicAuthorSelect } from '@/lib/db';

export async function POST(request: NextRequest) {
  const session = await getServerSession(authOptions);
  if (!session) return NextResponse.json({ error: 'unauthorized' }, { status: 401 });

  const { postId, parentId, body } = await request.json();
  if (!postId || !body?.trim()) return NextResponse.json({ error: 'missing fields' }, { status: 400 });

  const comment = await db.comment.create({
    data: { postId, parentId: parentId ?? null, body, authorId: session.user.id },
    include: { author: { select: publicAuthorSelect }, post: true },
  });

  const parentComment = parentId ? await db.comment.findUnique({ where: { id: parentId } }) : null;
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
