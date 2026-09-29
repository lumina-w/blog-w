import { NextRequest, NextResponse } from 'next/server';

import { apiUser, jsonError, rateLimitedResponse } from '@/lib/api';
import { sendFollowNotification } from '@/lib/brevo';
import { db } from '@/lib/db';
import { notify } from '@/lib/notify';
import { LIMITS, rulesFor } from '@/lib/rate-limit';

type Params = { params: Promise<{ userId: string }> };

export async function POST(_request: NextRequest, { params }: Params) {
  const user = await apiUser();
  if (user instanceof NextResponse) return user;
  const limited = await rateLimitedResponse(rulesFor('follow', LIMITS.follow, { userId: user.id }));
  if (limited) return limited;

  const { userId } = await params;
  if (userId === user.id) return jsonError('No puedes seguir tu propia cuenta.', 400);

  const target = await db.user.findUnique({ where: { id: userId }, select: { id: true, email: true } });
  if (!target) return jsonError('Usuario no encontrado.', 404);

  const existing = await db.follow.findUnique({
    where: { followerId_followingId: { followerId: user.id, followingId: userId } },
  });
  if (existing) return NextResponse.json({ ok: true });

  const follow = await db.follow.create({ data: { followerId: user.id, followingId: userId } });
  await notify({
    userIds: [userId],
    actorId: user.id,
    type: 'follow',
    referenceId: follow.id,
    message: `${user.name} empezó a seguirte.`,
    link: `/profile/${user.username}`,
  });
  await sendFollowNotification({ to: target.email, followerName: user.name, followerUsername: user.username });
  return NextResponse.json({ ok: true }, { status: 201 });
}

export async function DELETE(_request: NextRequest, { params }: Params) {
  const user = await apiUser();
  if (user instanceof NextResponse) return user;

  const { userId } = await params;
  await db.follow.deleteMany({ where: { followerId: user.id, followingId: userId } });
  return NextResponse.json({ ok: true });
}
