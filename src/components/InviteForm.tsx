'use client';

import { useActionState } from 'react';

import { acceptInvitation, type InviteFormState } from '@/app/auth/invite/[token]/actions';

const initialState: InviteFormState = { error: null };

export function InviteForm({ token }: { token: string }) {
  const action = acceptInvitation.bind(null, token);
  const [state, formAction, pending] = useActionState(action, initialState);

  return (
    <form action={formAction} className="flex flex-col gap-4">
      <input
        name="name"
        placeholder="Tu nombre"
        required
        className="rounded-lg border border-light bg-card p-3 text-sm text-text-primary outline-none focus:border-brand"
      />
      <input
        name="username"
        placeholder="username (3-20 caracteres)"
        required
        minLength={3}
        maxLength={20}
        pattern="[a-z0-9-]+"
        className="rounded-lg border border-light bg-card p-3 text-sm text-text-primary outline-none focus:border-brand"
      />
      {state.error && <p className="text-sm text-red-600">{state.error}</p>}
      <button type="submit" disabled={pending} className="btn-primary justify-center">
        {pending ? 'Creando cuenta...' : 'Crear cuenta'}
      </button>
    </form>
  );
}
