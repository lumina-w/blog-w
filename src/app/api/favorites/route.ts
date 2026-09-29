import { NextRequest, NextResponse } from 'next/server';

import { apiUser, jsonError, rateLimitedResponse, readJson } from '@/lib/api';
import { sendFavoriteNotification } from '@/lib/brevo';
import { db } from '@/lib/db';
import { notify } from '@/lib/notify';
import { LIMITS, rulesFor } from '@/lib/rate-limit';

export async function POST(request: NextRequest) {
  const user = await apiUser();
  if (user instanceof NextResponse) return user;
  const limited = await rateLimitedResponse(rulesFor('favorite', LIMITS.favorite, { userId: user.id }));
  if (limited) return limited;

  const { postId } = await readJson<{ postId: string }>(request);
  if (typeof postId !== 'string') return jsonError('Falta el post.', 400);
  const post = await db.post.findUnique({
    where: { id: postId },
    include: { author: { select: { email: true } } },
  });
  if (!post || post.status !== 'published') return jsonError('Post no encontrado.', 404);

  const existing = await db.favorite.findUnique({ where: { userId_postId: { userId: user.id, postId } } });
  if (existing) return NextResponse.json({ ok: true });

  const favorite = await db.favorite.create({ data: { postId, userId: user.id } });
  await notify({
    userIds: [post.authorId],
    actorId: user.id,
    type: 'favorite',
    referenceId: favorite.id,
    message: `${user.name} guardó “${post.title}”.`,
    link: `/posts/${post.slug}`,
  });
  if (post.authorId !== user.id) {
    await sendFavoriteNotification({
      to: post.author.email,
      fanName: user.name,
      postSlug: post.slug,
      postTitle: post.title,
    });
  }
  return NextResponse.json({ ok: true }, { status: 201 });
}

export async function DELETE(request: NextRequest) {
  const user = await apiUser();
  if (user instanceof NextResponse) return user;

  const { postId } = await readJson<{ postId: string }>(request);
  if (typeof postId !== 'string') return jsonError('Falta el post.', 400);
  await db.favorite.deleteMany({ where: { userId: user.id, postId } });
  return NextResponse.json({ ok: true });
}
