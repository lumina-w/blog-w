import { NextResponse } from 'next/server';

import { getT } from '@/i18n/server';
import { checkRateLimits, rateLimitText, type RateLimitRule } from '@/lib/rate-limit';
import { getCurrentUser, type CurrentUser } from '@/lib/session';

export function jsonError(error: string, status: number) {
  return NextResponse.json({ error }, { status });
}

export async function readJson<T>(request: Request): Promise<Partial<T>> {
  try {
    const data = await request.json();
    return data && typeof data === 'object' ? (data as Partial<T>) : {};
  } catch {
    return {};
  }
}

/** Usuario de la sesión o una respuesta 401 lista para devolver. */
export async function apiUser(): Promise<CurrentUser | NextResponse> {
  const user = await getCurrentUser();
  return user ?? jsonError((await getT()).t.api.unauthorized, 401);
}

/** Respuesta 429 lista para devolver si alguna regla bloquea; null si todas pasan. */
export async function rateLimitedResponse(rules: RateLimitRule[]) {
  const blocked = await checkRateLimits(rules);
  if (!blocked) return null;
  const retryAfter = Math.max(1, Math.ceil((blocked.resetAt.getTime() - Date.now()) / 1000));
  return NextResponse.json(
    { error: await rateLimitText(blocked) },
    { status: 429, headers: { 'Retry-After': String(retryAfter) } },
  );
}
