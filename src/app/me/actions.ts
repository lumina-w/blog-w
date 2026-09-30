'use server';

import { revalidatePath } from 'next/cache';

import type { FormState } from '@/app/auth/actions';
import { sendPasswordCodeEmail } from '@/lib/brevo';
import { db } from '@/lib/db';
import { hashPassword, passwordError, verifyPassword } from '@/lib/password';
import { checkRateLimits, LIMITS, rateLimitMessage, rulesFor } from '@/lib/rate-limit';
import { getCurrentUser } from '@/lib/session';
import { isOwnAvatarUrl } from '@/lib/storage';
import { consumeCode, issueCode } from '@/lib/tokens';
import { isValidUsername, normalizeUsername } from '@/lib/utils';

function field(formData: FormData, name: string, max: number): string {
  return String(formData.get(name) ?? '').trim().slice(0, max);
}

function optionalUrl(value: string): string | null | undefined {
  if (!value) return null;
  try {
    const url = new URL(value);
    return url.protocol === 'https:' || url.protocol === 'http:' ? url.toString() : undefined;
  } catch {
    return undefined;
  }
}

export async function updateProfileAction(_prev: FormState, formData: FormData): Promise<FormState> {
  const user = await getCurrentUser();
  if (!user) return { error: 'Tu sesión expiró. Vuelve a iniciar sesión.' };

  const name = field(formData, 'name', 80);
  const username = normalizeUsername(field(formData, 'username', 40));
  const headline = field(formData, 'headline', 80);
  const bio = field(formData, 'bio', 600);
  const avatarRaw = field(formData, 'avatar', 600);

  if (!name) return { error: 'Escribe tu nombre.' };
  if (!isValidUsername(username)) {
    return { error: 'El usuario debe tener entre 3 y 20 caracteres: minúsculas, números y guiones.' };
  }
  const taken = await db.user.findUnique({ where: { username }, select: { id: true } });
  if (taken && taken.id !== user.id) return { error: 'Ese usuario ya está en uso.' };

  // La foto solo puede ser una imagen subida por esta cuenta, la que ya tenía
  // (p. ej. la de Google o GitHub) o ninguna: nunca una URL arbitraria.
  const { avatar: currentAvatar } = await db.user.findUniqueOrThrow({
    where: { id: user.id },
    select: { avatar: true },
  });
  const avatar = avatarRaw || null;
  if (avatar && avatar !== currentAvatar && !isOwnAvatarUrl(avatar, user.id)) {
    return { error: 'La foto debe ser una imagen que subas desde aquí.' };
  }

  const links: Record<string, string> = {};
  for (const key of ['website', 'linkedin', 'github', 'x'] as const) {
    const url = optionalUrl(field(formData, key, 300));
    if (url === undefined) return { error: 'Los links deben ser URLs http(s) completas.' };
    if (url) links[key] = url;
  }

  await db.user.update({
    where: { id: user.id },
    data: { name, username, headline: headline || null, bio: bio || null, avatar, links },
  });
  revalidatePath('/', 'layout');
  return { ok: true, message: 'Perfil actualizado.' };
}

/** Manda al correo de la cuenta un código para crear la primera contraseña (cuentas que entran solo por OAuth). */
export async function sendPasswordCodeAction(): Promise<FormState> {
  const user = await getCurrentUser();
  if (!user) return { error: 'Tu sesión expiró. Vuelve a iniciar sesión.' };

  const blocked = await checkRateLimits(rulesFor('sendPasswordCode', LIMITS.sendPasswordCode, { userId: user.id }));
  if (blocked) return { error: rateLimitMessage(blocked) };

  const record = await db.user.findUnique({ where: { id: user.id }, select: { passwordHash: true, email: true } });
  if (!record) return { error: 'Tu sesión expiró. Vuelve a iniciar sesión.' };
  if (record.passwordHash) return { error: 'Tu cuenta ya tiene contraseña. Usa el formulario de cambio.' };

  try {
    await sendPasswordCodeEmail(record.email, await issueCode('setpw', record.email));
  } catch (error) {
    console.error('[me] no se pudo enviar el código', error);
    return { error: 'No pudimos enviar el correo. Intenta de nuevo en unos minutos.' };
  }
  return { ok: true, message: `Te enviamos un código a ${record.email}. Vence en 10 minutos.` };
}

export async function changePasswordAction(_prev: FormState, formData: FormData): Promise<FormState> {
  const user = await getCurrentUser();
  if (!user) return { error: 'Tu sesión expiró. Vuelve a iniciar sesión.' };

  const blocked = await checkRateLimits(rulesFor('changePassword', LIMITS.changePassword, { userId: user.id }));
  if (blocked) return { error: rateLimitMessage(blocked) };

  const current = String(formData.get('current') ?? '');
  const code = String(formData.get('code') ?? '');
  const next = String(formData.get('password') ?? '');
  const record = await db.user.findUnique({ where: { id: user.id }, select: { passwordHash: true, email: true } });
  if (!record) return { error: 'Tu sesión expiró. Vuelve a iniciar sesión.' };

  // Con contraseña se pide la actual; sin ella (Google, GitHub, LinkedIn), el
  // código que llegó al correo de la cuenta. Se valida antes de gastar el código.
  const pwError = passwordError(next);
  if (record.passwordHash) {
    if (!(await verifyPassword(current, record.passwordHash))) return { error: 'La contraseña actual no es correcta.' };
    if (pwError) return { error: pwError };
  } else {
    if (pwError) return { error: pwError };
    if (!(await consumeCode('setpw', record.email, code))) {
      return { error: 'El código no es válido o ya venció. Pide uno nuevo.' };
    }
  }

  const changed = Boolean(record.passwordHash);
  await db.user.update({
    where: { id: user.id },
    data: {
      passwordHash: await hashPassword(next),
      // Cambiar una contraseña existente cierra todas las sesiones abiertas
      // (también esta): quien la tuviera robada pierde el acceso.
      ...(changed ? { sessionVersion: { increment: 1 } } : {}),
    },
  });
  if (!changed) revalidatePath('/me');
  return changed
    ? { ok: true, message: 'Contraseña actualizada. Cerramos tus sesiones abiertas.', signOut: true }
    : { ok: true, message: 'Contraseña creada. Ya puedes entrar con tu correo.' };
}
