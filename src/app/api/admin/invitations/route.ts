import { randomBytes } from 'node:crypto';
import { NextRequest, NextResponse } from 'next/server';

import { getAdminSession } from '@/lib/admin';
import { db } from '@/lib/db';

export async function GET() {
  if (!(await getAdminSession())) return NextResponse.json({ error: 'forbidden' }, { status: 403 });
  const invitations = await db.invitation.findMany({ orderBy: { createdAt: 'desc' } });
  return NextResponse.json(invitations);
}

export async function POST(request: NextRequest) {
  const session = await getAdminSession();
  if (!session) return NextResponse.json({ error: 'forbidden' }, { status: 403 });
  const { email } = await request.json();
  if (typeof email !== 'string' || !/^\S+@\S+\.\S+$/.test(email.trim())) {
    return NextResponse.json({ error: 'email inválido' }, { status: 400 });
  }
  const token = randomBytes(32).toString('hex');
  const invitation = await db.invitation.upsert({
    where: { email: email.trim().toLowerCase() },
    create: {
      email: email.trim().toLowerCase(),
      token,
      createdBy: session.user.id,
      expiresAt: new Date(Date.now() + 7 * 24 * 60 * 60 * 1000),
    },
    update: { token, used: false, createdBy: session.user.id, expiresAt: new Date(Date.now() + 7 * 24 * 60 * 60 * 1000) },
  });
  return NextResponse.json({ ...invitation, url: `${process.env.NEXTAUTH_URL ?? 'http://localhost:3000'}/auth/invite/${token}` }, { status: 201 });
}
