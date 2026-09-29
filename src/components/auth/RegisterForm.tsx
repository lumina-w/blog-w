'use client';

import Link from 'next/link';
import { signIn } from 'next-auth/react';
import { useEffect, useState } from 'react';

import { registerAction } from '@/app/auth/actions';
import { FormNotice } from '@/components/auth/FormNotice';
import { useFormAction } from '@/components/useFormAction';
import { normalizeUsername } from '@/lib/utils';

type Props = {
  callbackUrl: string;
  /** Registro desde una invitación: el correo viene fijo. */
  invite?: { token: string; email: string };
};

export function RegisterForm({ callbackUrl, invite }: Props) {
  const [state, onSubmit, pending] = useFormAction(registerAction);
  const [password, setPassword] = useState('');
  const [username, setUsername] = useState('');
  const [signingIn, setSigningIn] = useState(false);

  // Con invitación la cuenta nace verificada: se inicia sesión de una.
  useEffect(() => {
    if (state.ok && state.email && invite) {
      setSigningIn(true);
      signIn('credentials', { email: state.email, password, callbackUrl });
    }
  }, [state, invite, password, callbackUrl]);

  if (state.ok && state.message) {
    return (
      <div className="auth__card">
        <FormNotice message={state.message} />
        <p style={{ fontSize: '14px' }}>
          Abre el link del correo y confirma tu contraseña para activar la cuenta. El link vence en 24 horas.
        </p>
      </div>
    );
  }

  return (
    <form className="auth__card" onSubmit={onSubmit}>
      <FormNotice error={state.error} />
      {invite && <input type="hidden" name="invite" value={invite.token} />}
      <div className="field">
        <label className="field__label" htmlFor="name">
          Nombre
        </label>
        <input id="name" name="name" className="input" autoComplete="name" required maxLength={80} />
      </div>
      <div className="field">
        <label className="field__label" htmlFor="username">
          Usuario
        </label>
        <input
          id="username"
          name="username"
          className="input input--mono"
          autoComplete="username"
          required
          value={username}
          onChange={(e) => setUsername(normalizeUsername(e.target.value))}
          maxLength={20}
        />
        <span className="field__hint">
          blog.luminaw.co/profile/{username || 'tu-usuario'} · minúsculas, números y guiones
        </span>
      </div>
      <div className="field">
        <label className="field__label" htmlFor="email">
          Correo
        </label>
        <input
          id="email"
          name="email"
          type="email"
          className="input"
          autoComplete="email"
          required
          defaultValue={invite?.email}
          readOnly={Boolean(invite)}
        />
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
          autoComplete="new-password"
          required
          minLength={10}
          value={password}
          onChange={(e) => setPassword(e.target.value)}
        />
        <span className="field__hint">Mínimo 10 caracteres.</span>
      </div>
      <button type="submit" className="btn-primary btn-block" disabled={pending || signingIn}>
        {signingIn ? 'Entrando…' : pending ? 'Creando cuenta…' : 'Crear cuenta'}
      </button>
      <span className="field__hint">
        Al crear tu cuenta aceptas los <Link href="/terminos">Términos</Link> y la{' '}
        <Link href="/privacidad">Política de privacidad</Link>.
      </span>
    </form>
  );
}
