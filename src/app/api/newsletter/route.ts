import { NextRequest, NextResponse } from 'next/server';

import { rateLimitedResponse } from '@/lib/api';
import { subscribeToNewsletter } from '@/lib/brevo';
import { clientIp, LIMITS, rulesFor } from '@/lib/rate-limit';
import { isValidEmail, normalizeEmail } from '@/lib/utils';

export async function POST(request: NextRequest) {
  const limited = await rateLimitedResponse(rulesFor('newsletter', LIMITS.newsletter, { ip: clientIp(request.headers) }));
  if (limited) return limited;

  const body = (await request.json().catch(() => null)) as { email?: unknown } | null;
  const email = normalizeEmail(typeof body?.email === 'string' ? body.email : '');
  if (!isValidEmail(email)) return NextResponse.json({ error: 'Escribe un correo válido.' }, { status: 400 });

  const result = await subscribeToNewsletter(email);
  if (result === 'not_configured') {
    return NextResponse.json({ error: 'La newsletter todavía no está disponible.' }, { status: 503 });
  }
  if (result === 'error') {
    return NextResponse.json({ error: 'No pudimos suscribirte. Intenta de nuevo.' }, { status: 502 });
  }
  return NextResponse.json({ ok: true });
}
