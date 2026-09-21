'use client';

import { signIn } from 'next-auth/react';

export default function SignInPage() {
  return (
    <div className="mx-auto flex max-w-sm flex-col gap-8 px-4 pt-24 pb-24 sm:px-6">
      <h1 className="text-center font-heading text-3xl font-bold text-text-primary">Entrar</h1>
      <p className="text-center text-sm text-text-muted">
        El acceso es solo por invitación. Si ya aceptaste tu invitación, entra con la misma cuenta.
      </p>

      <div className="flex flex-col gap-3">
        <button type="button" onClick={() => signIn('github')} className="btn-ghost justify-center">
          Continuar con GitHub
        </button>
        <button type="button" onClick={() => signIn('google')} className="btn-ghost justify-center">
          Continuar con Google
        </button>
      </div>
    </div>
  );
}
