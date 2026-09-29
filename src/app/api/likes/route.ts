import { NextRequest, NextResponse } from 'next/server';

import { apiUser, jsonError, rateLimitedResponse, readJson } from '@/lib/api';
import { db } from '@/lib/db';
import { notify } from '@/lib/notify';
import { LIMITS, rulesFor } from '@/lib/rate-limit';

export async function POST(request: NextRequest) {
  const user = await apiUser();
  if (user instanceof NextResponse) return user;
  const limited = await rateLimitedResponse(rulesFor('like', LIMITS.like, { userId: user.id }));
  if (limited) return limited;

  const { postId } = await readJson<{ postId: string }>(request);
  if (typeof postId !== 'string') return jsonError('Falta el post.', 400);
  const post = await db.post.findUnique({ where: { id: postId }, select: { id: true, slug: true, title: true, authorId: true, status: true } });
  if (!post || post.status !== 'published') return jsonError('Post no encontrado.', 404);

  const existing = await db.like.findUnique({ where: { userId_postId: { userId: user.id, postId } } });
  if (existing) return NextResponse.json({ ok: true });

  const like = await db.like.create({ data: { userId: user.id, postId } });
  await notify({
    userIds: [post.authorId],
    actorId: user.id,
    type: 'like',
    referenceId: like.id,
    message: `A ${user.name} le gustó “${post.title}”.`,
    link: `/posts/${post.slug}`,
  });
  return NextResponse.json({ ok: true }, { status: 201 });
}

export async function DELETE(request: NextRequest) {
  const user = await apiUser();
  if (user instanceof NextResponse) return user;

  const { postId } = await readJson<{ postId: string }>(request);
  if (typeof postId !== 'string') return jsonError('Falta el post.', 400);
  await db.like.deleteMany({ where: { userId: user.id, postId } });
  return NextResponse.json({ ok: true });
}
