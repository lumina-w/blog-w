import { NextResponse } from 'next/server';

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
  return user ?? jsonError('Inicia sesión para continuar.', 401);
}
