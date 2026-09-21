'use server';

import { encode } from 'next-auth/jwt';
import { cookies } from 'next/headers';
import { redirect } from 'next/navigation';

import { db } from '@/lib/db';
import { isValidUsername, normalizeUsername } from '@/lib/utils';

export type InviteFormState = { error: string | null };

const SESSION_MAX_AGE = 30 * 24 * 60 * 60; // 30 días, default de NextAuth para sesiones jwt

export async function acceptInvitation(
  token: string,
  _prevState: InviteFormState,
  formData: FormData,
): Promise<InviteFormState> {
  const invitation = await db.invitation.findUnique({ where: { token } });

  if (!invitation || invitation.used || invitation.expiresAt < new Date()) {
    return { error: 'Esta invitación no es válida o ya expiró.' };
  }

  const name = String(formData.get('name') ?? '').trim();
  const username = normalizeUsername(String(formData.get('username') ?? ''));

  if (!name) return { error: 'Ingresa tu nombre.' };
  if (!isValidUsername(username)) {
    return { error: 'El username debe tener 3-20 caracteres: minúsculas, números y guiones.' };
  }

  const taken = await db.user.findUnique({ where: { username } });
  if (taken) return { error: 'Ese username ya está en uso.' };

  const user = await db.user.create({
    data: { email: invitation.email, username, name },
  });

  await db.invitation.update({
    where: { id: invitation.id },
    data: { used: true, userId: user.id },
  });

  // No hay password: minteamos manualmente la cookie de sesión de NextAuth
  // (jwt strategy) para loguear a la persona de una en vez de mandarla a
  // pasar por un provider OAuth justo después de crear la cuenta.
  const secureCookie = (process.env.NEXTAUTH_URL ?? '').startsWith('https://');
  const cookieName = secureCookie ? '__Secure-next-auth.session-token' : 'next-auth.session-token';

  const sessionToken = await encode({
    token: { sub: user.id, name: user.name, email: user.email, username: user.username },
    secret: process.env.NEXTAUTH_SECRET!,
    maxAge: SESSION_MAX_AGE,
  });

  (await cookies()).set(cookieName, sessionToken, {
    httpOnly: true,
    secure: secureCookie,
    sameSite: 'lax',
    path: '/',
    maxAge: SESSION_MAX_AGE,
  });

  redirect('/');
}
