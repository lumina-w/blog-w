import { NextRequest, NextResponse } from 'next/server';

import { apiUser, jsonError, rateLimitedResponse, readJson } from '@/lib/api';
import { db } from '@/lib/db';
import { parseAction, parsePostInput } from '@/lib/post-input';
import { updatePost } from '@/lib/post-write';
import { LIMITS, rulesFor } from '@/lib/rate-limit';

type Params = { params: Promise<{ id: string }> };

/**
 * Edita un post propio. Si no es admin, cualquier edición deja el post en
 * borrador o en revisión: un post publicado que se edita sale del aire hasta
 * que la admin apruebe los cambios.
 */
export async function PATCH(request: NextRequest, { params }: Params) {
  const user = await apiUser();
  if (user instanceof NextResponse) return user;
  // Misma llave que la creación: crear y editar comparten el cupo.
  const limited = await rateLimitedResponse(rulesFor('post', LIMITS.post, { userId: user.id }));
  if (limited) return limited;

  const { id } = await params;
  const existing = await db.post.findUnique({
    where: { id },
    select: { id: true, authorId: true, status: true, slug: true, publishedAt: true },
  });
  if (!existing) return jsonError('Post no encontrado.', 404);
  if (existing.authorId !== user.id) return jsonError('Solo el autor puede editar este post.', 403);

  const raw = await readJson<Record<string, unknown>>(request);
  const action = parseAction(raw.action, user);
  if (!action) return jsonError('Acción no válida.', 400);
  const { data, error } = parsePostInput(raw);
  if (!data) return jsonError(error ?? 'Datos no válidos.', 400);

  const post = await updatePost(user, existing, data, action);
  return NextResponse.json({ id: post.id, slug: post.slug, status: post.status });
}

export async function DELETE(_request: NextRequest, { params }: Params) {
  const user = await apiUser();
  if (user instanceof NextResponse) return user;

  const { id } = await params;
  const post = await db.post.findUnique({ where: { id }, select: { authorId: true } });
  if (!post) return jsonError('Post no encontrado.', 404);
  if (post.authorId !== user.id && !user.isAdmin) return jsonError('No puedes borrar este post.', 403);

  await db.post.delete({ where: { id } });
  return NextResponse.json({ ok: true });
}
