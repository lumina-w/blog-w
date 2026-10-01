import { NextRequest, NextResponse } from 'next/server';

import { apiUser, jsonError } from '@/lib/api';
import { getT } from '@/i18n/server';
import { db } from '@/lib/db';

/** Borra un comentario (y sus respuestas, por cascada). Autor o admin. */
export async function DELETE(_request: NextRequest, { params }: { params: Promise<{ id: string }> }) {
  const user = await apiUser();
  if (user instanceof NextResponse) return user;

  const { t } = await getT();
  const { id } = await params;
  const comment = await db.comment.findUnique({ where: { id }, select: { authorId: true } });
  if (!comment) return jsonError(t.post.errors.commentNotFound, 404);
  if (comment.authorId !== user.id && !user.isAdmin) return jsonError(t.post.errors.cannotDeleteComment, 403);

  await db.comment.delete({ where: { id } });
  return NextResponse.json({ ok: true });
}
