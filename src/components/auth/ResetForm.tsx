'use client';

import { useRouter } from 'next/navigation';
import { useEffect } from 'react';

import { resetPasswordAction } from '@/app/auth/actions';
import { FormNotice } from '@/components/auth/FormNotice';
import { useFormAction } from '@/components/useFormAction';

export function ResetForm({ token }: { token: string }) {
  const router = useRouter();
  const [state, onSubmit, pending] = useFormAction(resetPasswordAction);

  useEffect(() => {
    if (state.ok && state.email) {
      router.push(`/auth/signin?reset=1&email=${encodeURIComponent(state.email)}`);
    }
  }, [state, router]);

  return (
    <form className="auth__card" onSubmit={onSubmit}>
      <FormNotice error={state.error} />
      <input type="hidden" name="token" value={token} />
      <div className="field">
        <label className="field__label" htmlFor="password">
          Nueva contraseña
        </label>
        <input
          id="password"
          name="password"
          type="password"
          className="input"
          autoComplete="new-password"
          required
          minLength={10}
        />
        <span className="field__hint">Mínimo 10 caracteres.</span>
      </div>
      <div className="field">
        <label className="field__label" htmlFor="confirm">
          Confirmar contraseña
        </label>
        <input id="confirm" name="confirm" type="password" className="input" autoComplete="new-password" required />
      </div>
      <button type="submit" className="btn-primary btn-block" disabled={pending || state.ok}>
        {pending ? 'Guardando…' : 'Guardar contraseña'}
      </button>
    </form>
  );
}
