import { NextRequest, NextResponse } from 'next/server';

import { apiUser, jsonError, rateLimitedResponse, readJson } from '@/lib/api';
import { notifyCommentHeld, notifyCommentPublished } from '@/lib/comments';
import { MAX_COMMENT_LENGTH } from '@/lib/constants';
import { db } from '@/lib/db';
import { initials } from '@/lib/format';
import { moderateComment } from '@/lib/moderation';
import { LIMITS, rulesFor } from '@/lib/rate-limit';

export async function POST(request: NextRequest) {
  const user = await apiUser();
  if (user instanceof NextResponse) return user;
  const limited = await rateLimitedResponse(rulesFor('comment', LIMITS.comment, { userId: user.id }));
  if (limited) return limited;

  const { postId, parentId, body } = await readJson<{ postId: string; parentId: string; body: string }>(request);
  const text = typeof body === 'string' ? body.trim() : '';
  if (typeof postId !== 'string' || !text) return jsonError('Escribe un comentario.', 400);
  if (text.length > MAX_COMMENT_LENGTH) {
    return jsonError(`El comentario supera ${MAX_COMMENT_LENGTH} caracteres.`, 400);
  }

  const post = await db.post.findUnique({
    where: { id: postId },
    select: { id: true, title: true, status: true },
  });
  if (!post || post.status !== 'published') return jsonError('Post no encontrado.', 404);

  const parent =
    typeof parentId === 'string' && parentId
      ? await db.comment.findUnique({
          where: { id: parentId },
          select: { id: true, postId: true, status: true },
        })
      : null;
  // Solo se responde a comentarios visibles: una respuesta publicada bajo un
  // comentario retenido quedaría huérfana en el hilo.
  if (parentId && (!parent || parent.postId !== post.id || parent.status !== 'published')) {
    return jsonError('El comentario original no existe.', 400);
  }

  // La admin no se modera a sí misma.
  const moderation = user.isAdmin ? { status: 'published' as const, reason: null } : moderateComment(text);

  const comment = await db.comment.create({
    data: {
      postId: post.id,
      parentId: parent?.id ?? null,
      body: text,
      authorId: user.id,
      status: moderation.status,
      moderationReason: moderation.reason,
    },
    include: { author: { select: { id: true, username: true, name: true, avatar: true } } },
  });

  if (moderation.status === 'pending') {
    await notifyCommentHeld({
      commentId: comment.id,
      authorId: user.id,
      authorName: user.name,
      postTitle: post.title,
    });
  } else {
    await notifyCommentPublished(comment.id);
  }

  return NextResponse.json(
    {
      id: comment.id,
      body: comment.body,
      createdAt: comment.createdAt.toISOString(),
      parentId: comment.parentId,
      pending: moderation.status === 'pending',
      author: { ...comment.author, initials: initials(comment.author.name) },
      replies: [],
    },
    { status: moderation.status === 'pending' ? 202 : 201 },
  );
}
