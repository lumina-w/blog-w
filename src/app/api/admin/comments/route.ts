import { NextRequest, NextResponse } from 'next/server';

import { getAdminSession } from '@/lib/admin';
import { db, publicAuthorSelect } from '@/lib/db';

export async function GET() {
  if (!(await getAdminSession())) return NextResponse.json({ error: 'forbidden' }, { status: 403 });
  const comments = await db.comment.findMany({
    where: { status: 'pending' },
    include: { author: { select: publicAuthorSelect }, post: { select: { title: true, slug: true } } },
    orderBy: { createdAt: 'asc' },
  });
  return NextResponse.json(comments);
}

export async function PATCH(request: NextRequest) {
  const session = await getAdminSession();
  if (!session) return NextResponse.json({ error: 'forbidden' }, { status: 403 });
  const { id, status } = await request.json();
  if (!id || !['published', 'rejected'].includes(status)) {
    return NextResponse.json({ error: 'invalid moderation decision' }, { status: 400 });
  }
  const comment = await db.comment.update({
    where: { id },
    data: { status, moderatedAt: new Date(), moderationReason: `Moderado por ${session.user.email}` },
  });
  return NextResponse.json(comment);
}
