import type { Locale } from '@/i18n/config';
import { pluralize } from '@/i18n/format';
import { messages } from '@/i18n/messages';
import { getLocale } from '@/i18n/server';
import { db } from '@/lib/db';

export type RateLimitResult = { allowed: boolean; remaining: number; resetAt: Date };
export type RateLimitRule = { key: string; limit: number; windowMs: number };

export const MINUTE = 60 * 1000;
export const HOUR = 60 * MINUTE;

/**
 * Límites por acción. Los de comentarios, favoritos, follow y posts vienen de
 * la integración anterior; el resto cubre las rutas que envían correo o
 * aceptan credenciales, que son las que se pueden abusar sin sesión.
 */
export const LIMITS = {
  register: { perIp: [15, HOUR], perEmail: [3, HOUR] },
  resendVerification: { perIp: [10, HOUR], perEmail: [3, HOUR] },
  forgotPassword: { perIp: [10, HOUR], perEmail: [3, HOUR] },
  login: { perIp: [30, 15 * MINUTE] },
  changePassword: { perUser: [10, HOUR] },
  sendPasswordCode: { perUser: [3, HOUR] },
  newsletter: { perIp: [5, HOUR] },
  search: { perIp: [120, MINUTE] },
  comment: { perUser: [10, HOUR] },
  like: { perUser: [60, HOUR] },
  favorite: { perUser: [30, HOUR] },
  follow: { perUser: [30, HOUR] },
  post: { perUser: [20, HOUR] },
  upload: { perUser: [30, HOUR] },
  newsletterSend: { perUser: [5, HOUR] },
} as const;

/**
 * Cuenta una llamada más para `key` y dice si sigue dentro del límite.
 *
 * Una sola sentencia atómica: dos requests simultáneos no pueden leer el mismo
 * contador. Ventana fija: al vencer, la primera llamada la reinicia. Se compara
 * contra `NOW() AT TIME ZONE 'UTC'` porque las columnas son `timestamp` sin
 * zona y Prisma las guarda en UTC.
 */
export async function consumeRateLimit(key: string, limit: number, windowMs: number): Promise<RateLimitResult> {
  const windowSeconds = windowMs / 1000;
  const rows = await db.$queryRaw<{ count: number; resetAt: Date }[]>`
    INSERT INTO "RateLimit" ("key", "count", "resetAt", "updatedAt")
    VALUES (
      ${key}, 1,
      (NOW() AT TIME ZONE 'UTC') + make_interval(secs => ${windowSeconds}::double precision),
      NOW() AT TIME ZONE 'UTC'
    )
    ON CONFLICT ("key") DO UPDATE SET
      "count" = CASE WHEN "RateLimit"."resetAt" <= (NOW() AT TIME ZONE 'UTC') THEN 1 ELSE "RateLimit"."count" + 1 END,
      "resetAt" = CASE
        WHEN "RateLimit"."resetAt" <= (NOW() AT TIME ZONE 'UTC') THEN EXCLUDED."resetAt"
        ELSE "RateLimit"."resetAt"
      END,
      "updatedAt" = NOW() AT TIME ZONE 'UTC'
    RETURNING "count", "resetAt"`;

  const { count, resetAt } = rows[0];
  // Ocasionalmente se limpian las ventanas vencidas hace más de un día.
  if (Math.random() < 0.02) {
    db.rateLimit
      .deleteMany({ where: { resetAt: { lt: new Date(Date.now() - 24 * HOUR) } } })
      .catch(() => undefined);
  }
  return { allowed: count <= limit, remaining: Math.max(0, limit - count), resetAt };
}

/**
 * Aplica varias reglas y devuelve la primera que bloquea, o null si todas
 * pasan. Si la base falla, deja pasar: es una defensa, no puede tumbar el
 * sitio (se registra el error).
 */
export async function checkRateLimits(rules: RateLimitRule[]): Promise<RateLimitResult | null> {
  for (const rule of rules) {
    try {
      const result = await consumeRateLimit(rule.key, rule.limit, rule.windowMs);
      if (!result.allowed) return result;
    } catch (error) {
      console.error('[rate-limit] no se pudo consultar el límite', error);
      return null;
    }
  }
  return null;
}

type HeaderBag = Headers | Record<string, string | string[] | undefined>;

function readHeader(headers: HeaderBag, name: string): string | undefined {
  if (typeof (headers as Headers).get === 'function') return (headers as Headers).get(name) ?? undefined;
  const value = (headers as Record<string, string | string[] | undefined>)[name];
  return Array.isArray(value) ? value[0] : value;
}

/** IP del cliente. En Vercel `x-forwarded-for` la fija la plataforma. */
export function clientIp(headers: HeaderBag): string {
  const forwarded = readHeader(headers, 'x-forwarded-for')?.split(',')[0]?.trim();
  return forwarded || readHeader(headers, 'x-real-ip')?.trim() || 'unknown';
}

/** "Demasiados intentos. Vuelve a intentarlo en 12 minutos." (en el idioma pedido) */
export function rateLimitMessage(
  result: Pick<RateLimitResult, 'resetAt'>,
  locale: Locale = 'es',
  now: Date = new Date(),
): string {
  const minutes = Math.max(1, Math.ceil((result.resetAt.getTime() - now.getTime()) / MINUTE));
  return pluralize(messages[locale].api.rateLimited, minutes);
}

/** Igual que `rateLimitMessage`, en el idioma del request en curso. */
export async function rateLimitText(result: Pick<RateLimitResult, 'resetAt'>): Promise<string> {
  return rateLimitMessage(result, await getLocale());
}

/** Reglas por IP y por correo/usuario para una acción con `perIp` y/o `perEmail`. */
export function rulesFor(
  action: string,
  spec: { perIp?: readonly [number, number]; perEmail?: readonly [number, number]; perUser?: readonly [number, number] },
  ids: { ip?: string; email?: string; userId?: string },
): RateLimitRule[] {
  const rules: RateLimitRule[] = [];
  if (spec.perIp && ids.ip) rules.push({ key: `${action}:ip:${ids.ip}`, limit: spec.perIp[0], windowMs: spec.perIp[1] });
  if (spec.perEmail && ids.email) {
    rules.push({ key: `${action}:email:${ids.email}`, limit: spec.perEmail[0], windowMs: spec.perEmail[1] });
  }
  if (spec.perUser && ids.userId) {
    rules.push({ key: `${action}:user:${ids.userId}`, limit: spec.perUser[0], windowMs: spec.perUser[1] });
  }
  return rules;
}
