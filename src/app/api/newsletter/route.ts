import { NextRequest, NextResponse } from 'next/server';

const emailPattern = /^\S+@\S+\.\S+$/;

export async function POST(request: NextRequest) {
  const { email } = await request.json();
  if (typeof email !== 'string' || !emailPattern.test(email.trim())) return NextResponse.json({ error: 'email inválido' }, { status: 400 });
  const apiKey = process.env.BREVO_API_KEY;
  const listId = Number(process.env.BREVO_NEWSLETTER_LIST_ID);
  if (!apiKey || !Number.isInteger(listId) || listId < 1) return NextResponse.json({ error: 'newsletter no configurada' }, { status: 503 });

  const response = await fetch('https://api.brevo.com/v3/contacts', {
    method: 'POST',
    headers: { accept: 'application/json', 'content-type': 'application/json', 'api-key': apiKey },
    body: JSON.stringify({ email: email.trim().toLowerCase(), listIds: [listId], updateEnabled: true }),
  });
  if (!response.ok && response.status !== 204) return NextResponse.json({ error: 'no se pudo registrar el email' }, { status: 502 });
  return NextResponse.json({ ok: true });
}
