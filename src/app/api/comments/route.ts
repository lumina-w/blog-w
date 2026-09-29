import { NextRequest, NextResponse } from 'next/server';

import { apiUser, jsonError, readJson } from '@/lib/api';
import { sendReplyNotification } from '@/lib/brevo';
import { db } from '@/lib/db';
import { initials } from '@/lib/format';
import { notify } from '@/lib/notify';

const MAX_LENGTH = 5000;

export async function POST(request: NextRequest) {
  const user = await apiUser();
  if (user instanceof NextResponse) return user;

  const { postId, parentId, body } = await readJson<{ postId: string; parentId: string; body: string }>(request);
  const text = typeof body === 'string' ? body.trim() : '';
  if (typeof postId !== 'string' || !text) return jsonError('Escribe un comentario.', 400);
  if (text.length > MAX_LENGTH) return jsonError(`El comentario supera ${MAX_LENGTH} caracteres.`, 400);

  const post = await db.post.findUnique({
    where: { id: postId },
    select: { id: true, slug: true, title: true, status: true, authorId: true },
  });
  if (!post || post.status !== 'published') return jsonError('Post no encontrado.', 404);

  const parent =
    typeof parentId === 'string' && parentId
      ? await db.comment.findUnique({ where: { id: parentId }, select: { id: true, postId: true, authorId: true } })
      : null;
  if (parentId && (!parent || parent.postId !== post.id)) return jsonError('El comentario original no existe.', 400);

  const comment = await db.comment.create({
    data: { postId: post.id, parentId: parent?.id ?? null, body: text, authorId: user.id },
    include: { author: { select: { id: true, username: true, name: true, avatar: true } } },
  });

  const recipientId = parent?.authorId ?? post.authorId;
  await notify({
    userIds: [recipientId],
    actorId: user.id,
    type: 'reply',
    referenceId: comment.id,
    message: parent
      ? `${user.name} respondió tu comentario en “${post.title}”.`
      : `${user.name} comentó “${post.title}”.`,
    link: `/posts/${post.slug}#comentarios`,
  });
  if (recipientId !== user.id) {
    const recipient = await db.user.findUnique({ where: { id: recipientId }, select: { email: true } });
    if (recipient) {
      await sendReplyNotification({
        to: recipient.email,
        replierName: user.name,
        postSlug: post.slug,
        postTitle: post.title,
      });
    }
  }

  return NextResponse.json(
    {
      id: comment.id,
      body: comment.body,
      createdAt: comment.createdAt.toISOString(),
      parentId: comment.parentId,
      author: { ...comment.author, initials: initials(comment.author.name) },
      replies: [],
    },
    { status: 201 },
  );
}
