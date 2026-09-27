import { db } from '@/lib/db';

type RateLimitResult = { allowed: boolean; remaining: number; resetAt: Date };

export async function consumeRateLimit(key: string, limit: number, windowMs: number): Promise<RateLimitResult> {
  const now = new Date();
  const resetAt = new Date(now.getTime() + windowMs);
  const current = await db.rateLimit.findUnique({ where: { key } });

  if (!current || current.resetAt <= now) {
    const next = await db.rateLimit.upsert({
      where: { key },
      create: { key, count: 1, resetAt },
      update: { count: 1, resetAt },
    });
    return { allowed: true, remaining: Math.max(0, limit - next.count), resetAt: next.resetAt };
  }

  if (current.count >= limit) {
    return { allowed: false, remaining: 0, resetAt: current.resetAt };
  }

  const next = await db.rateLimit.update({ where: { key }, data: { count: { increment: 1 } } });
  return { allowed: true, remaining: Math.max(0, limit - next.count), resetAt: next.resetAt };
}

export function requestIdentifier(request: Request, fallback: string): string {
  const forwarded = request.headers.get('x-forwarded-for')?.split(',')[0]?.trim();
  return forwarded || request.headers.get('x-real-ip') || fallback;
}
