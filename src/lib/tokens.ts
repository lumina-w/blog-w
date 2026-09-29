import { createHash, randomBytes } from 'crypto';

import { db } from '@/lib/db';

export type TokenPurpose = 'verify' | 'reset';

const TTL_MS: Record<TokenPurpose, number> = {
  verify: 24 * 60 * 60 * 1000,
  reset: 60 * 60 * 1000,
};

export function randomToken(): string {
  return randomBytes(32).toString('base64url');
}

/** En la base solo vive el hash: una fuga de la tabla no sirve para usar los links. */
export function hashToken(token: string): string {
  return createHash('sha256').update(token).digest('hex');
}

function identifier(purpose: TokenPurpose, email: string) {
  return `${purpose}:${email}`;
}

/** Crea un token de un solo uso y borra los anteriores del mismo propósito. */
export async function issueToken(purpose: TokenPurpose, email: string): Promise<string> {
  const token = randomToken();
  const id = identifier(purpose, email);
  await db.$transaction([
    db.verificationToken.deleteMany({ where: { identifier: id } }),
    db.verificationToken.create({
      data: { identifier: id, token: hashToken(token), expires: new Date(Date.now() + TTL_MS[purpose]) },
    }),
  ]);
  return token;
}

/** Devuelve el email dueño del token si es válido y lo consume. */
export async function consumeToken(purpose: TokenPurpose, token: string): Promise<string | null> {
  if (!token) return null;
  const record = await db.verificationToken.findUnique({ where: { token: hashToken(token) } });
  if (!record || !record.identifier.startsWith(`${purpose}:`)) return null;

  await db.verificationToken.deleteMany({ where: { token: record.token } });
  if (record.expires < new Date()) return null;

  return record.identifier.slice(purpose.length + 1);
}

/** Valida sin consumir (para mostrar el formulario de nueva contraseña). */
export async function peekToken(purpose: TokenPurpose, token: string): Promise<string | null> {
  if (!token) return null;
  const record = await db.verificationToken.findUnique({ where: { token: hashToken(token) } });
  if (!record || !record.identifier.startsWith(`${purpose}:`) || record.expires < new Date()) return null;
  return record.identifier.slice(purpose.length + 1);
}
