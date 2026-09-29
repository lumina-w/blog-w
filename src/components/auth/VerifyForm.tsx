'use client';

import { signIn } from 'next-auth/react';
import { useEffect, useState } from 'react';

import { verifyEmailAction } from '@/app/auth/actions';
import { FormNotice } from '@/components/auth/FormNotice';
import { useFormAction } from '@/components/useFormAction';

export function VerifyForm({ token, email }: { token: string; email: string }) {
  const [state, onSubmit, pending] = useFormAction(verifyEmailAction);
  const [password, setPassword] = useState('');

  useEffect(() => {
    if (state.ok && state.email) signIn('credentials', { email: state.email, password, callbackUrl: '/' });
  }, [state, password]);

  return (
    <form className="auth__card" onSubmit={onSubmit}>
      <FormNotice error={state.error} message={state.ok ? 'Cuenta verificada. Entrando…' : undefined} />
      <input type="hidden" name="token" value={token} />
      <div className="field">
        <label className="field__label" htmlFor="email">
          Correo
        </label>
        <input id="email" className="input" value={email} readOnly />
      </div>
      <div className="field">
        <label className="field__label" htmlFor="password">
          Contraseña
        </label>
        <input
          id="password"
          name="password"
          type="password"
          className="input"
          autoComplete="current-password"
          required
          value={password}
          onChange={(e) => setPassword(e.target.value)}
        />
        <span className="field__hint">La misma que elegiste al crear la cuenta.</span>
      </div>
      <button type="submit" className="btn-primary btn-block" disabled={pending || state.ok}>
        {pending ? 'Verificando…' : 'Verificar y entrar'}
      </button>
    </form>
  );
}
