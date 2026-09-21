'use client';

import { signIn } from 'next-auth/react';
import { useState } from 'react';

export default function SignInPage() {
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [error, setError] = useState('');

  async function handleEmailSignIn(e: React.FormEvent) {
    e.preventDefault();
    const res = await signIn('email', { email, password, redirect: false });
    if (res?.error) setError('Email o contraseña incorrectos.');
    else window.location.href = '/';
  }

  return (
    <div className="mx-auto flex max-w-sm flex-col gap-8 px-4 pt-24 pb-24 sm:px-6">
      <h1 className="text-center font-heading text-3xl font-bold text-text-primary">Entrar</h1>

      <div className="flex flex-col gap-3">
        <button type="button" onClick={() => signIn('github')} className="btn-ghost justify-center">
          Continuar con GitHub
        </button>
        <button type="button" onClick={() => signIn('google')} className="btn-ghost justify-center">
          Continuar con Google
        </button>
      </div>

      <div className="flex items-center gap-3 text-xs text-text-muted uppercase">
        <span className="h-px flex-1 bg-light" />
        o con tu invitación
        <span className="h-px flex-1 bg-light" />
      </div>

      <form onSubmit={handleEmailSignIn} className="flex flex-col gap-3">
        <input
          type="email"
          required
          value={email}
          onChange={(e) => setEmail(e.target.value)}
          placeholder="Email"
          className="rounded-lg border border-light bg-card p-3 text-sm text-text-primary outline-none focus:border-brand"
        />
        <input
          type="password"
          required
          value={password}
          onChange={(e) => setPassword(e.target.value)}
          placeholder="Contraseña"
          className="rounded-lg border border-light bg-card p-3 text-sm text-text-primary outline-none focus:border-brand"
        />
        {error && <p className="text-sm text-red-600">{error}</p>}
        <button type="submit" className="btn-primary justify-center">
          Entrar
        </button>
      </form>
    </div>
  );
}
