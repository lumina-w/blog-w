'use client';

import { useState } from 'react';

export function InvitationManager() {
  const [email, setEmail] = useState('');
  const [url, setUrl] = useState('');
  const [error, setError] = useState('');

  async function createInvitation(event: React.FormEvent) {
    event.preventDefault();
    setError('');
    const response = await fetch('/api/admin/invitations', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ email }),
    });
    const data = await response.json();
    if (!response.ok) return setError(data.error ?? 'No se pudo crear la invitación.');
    setUrl(data.url);
    setEmail('');
  }

  return (
    <div className="flex flex-col gap-4">
      <form onSubmit={createInvitation} className="flex gap-3">
        <input value={email} onChange={(event) => setEmail(event.target.value)} type="email" required placeholder="persona@ejemplo.com" className="min-w-0 flex-1 rounded-lg border border-light bg-card p-3 text-text-primary" />
        <button type="submit" className="btn-primary">Crear</button>
      </form>
      {error && <p className="text-sm text-red-600">{error}</p>}
      {url && <p className="break-all rounded-lg bg-card p-3 text-sm text-text-muted">Link de invitación: {url}</p>}
    </div>
  );
}
