import { NextRequest, NextResponse } from 'next/server';

import { apiUser, jsonError } from '@/lib/api';
import { db } from '@/lib/db';

/** Borra un comentario (y sus respuestas, por cascada). Autor o admin. */
export async function DELETE(_request: NextRequest, { params }: { params: Promise<{ id: string }> }) {
  const user = await apiUser();
  if (user instanceof NextResponse) return user;

  const { id } = await params;
  const comment = await db.comment.findUnique({ where: { id }, select: { authorId: true } });
  if (!comment) return jsonError('Comentario no encontrado.', 404);
  if (comment.authorId !== user.id && !user.isAdmin) return jsonError('No puedes borrar este comentario.', 403);

  await db.comment.delete({ where: { id } });
  return NextResponse.json({ ok: true });
}
