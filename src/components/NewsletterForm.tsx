'use client';

import { useState } from 'react';

export function NewsletterForm() {
  const [email, setEmail] = useState('');
  const [message, setMessage] = useState('');
  async function submit(event: React.FormEvent) {
    event.preventDefault();
    const response = await fetch('/api/newsletter', { method: 'POST', headers: { 'Content-Type': 'application/json' }, body: JSON.stringify({ email }) });
    const data = await response.json();
    setMessage(response.ok ? 'Listo. Revisa tu correo.' : data.error ?? 'No se pudo registrar.');
    if (response.ok) setEmail('');
  }
  return <form onSubmit={submit} className="flex flex-col gap-2 sm:flex-row"><input required type="email" value={email} onChange={(event) => setEmail(event.target.value)} placeholder="tu@email.com" className="rounded-lg border border-light bg-card p-3 text-sm text-text-primary" /><button type="submit" className="btn-primary">Suscribirme</button>{message && <span className="self-center text-sm text-text-muted">{message}</span>}</form>;
}
