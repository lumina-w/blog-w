'use client';

import Link from 'next/link';
import { signIn } from 'next-auth/react';
import { startTransition, useActionState, useState } from 'react';

import { resendVerificationAction, type FormState } from '@/app/auth/actions';
import { FormNotice } from '@/components/auth/FormNotice';

const ERRORS: Record<string, string> = {
  CredentialsSignin: 'Correo o contraseña incorrectos.',
  LOCKED: 'Demasiados intentos fallidos. Espera 15 minutos o restablece tu contraseña.',
  RATE_LIMITED: 'Demasiados intentos desde tu conexión. Espera unos minutos e inténtalo de nuevo.',
  SUSPENDED: 'Tu cuenta está suspendida. Escríbenos si crees que es un error.',
  EMAIL_NOT_VERIFIED: 'Tu correo todavía no está verificado. Abre el link que te enviamos.',
  AccessDenied: 'Tu cuenta de ese proveedor no tiene el correo verificado. Verifícalo allá o entra con otro método.',
  OAuthAccountNotLinked: 'Ese correo ya está vinculado a otro método de inicio de sesión.',
  OAuthCallback: 'No pudimos completar el inicio de sesión con ese proveedor. Intenta de nuevo.',
  Default: 'No pudimos iniciar sesión. Intenta de nuevo.',
};

type Props = { callbackUrl: string; initialEmail?: string; initialError?: string; initialMessage?: string };

export function SignInForm({ callbackUrl, initialEmail = '', initialError, initialMessage }: Props) {
  const [email, setEmail] = useState(initialEmail);
  const [password, setPassword] = useState('');
  const [error, setError] = useState<string | undefined>(
    initialError ? (ERRORS[initialError] ?? ERRORS.Default) : undefined,
  );
  const [code, setCode] = useState<string | undefined>(initialError);
  const [pending, setPending] = useState(false);
  const [resendState, resend, resending] = useActionState<FormState, FormData>(resendVerificationAction, {});

  async function onSubmit(e: React.FormEvent) {
    e.preventDefault();
    setPending(true);
    setError(undefined);
    const res = await signIn('credentials', { email, password, redirect: false, callbackUrl });
    if (res?.ok && !res.error) {
      window.location.assign(res.url ?? callbackUrl);
      return;
    }
    setPending(false);
    setCode(res?.error ?? 'Default');
    setError(ERRORS[res?.error ?? 'Default'] ?? ERRORS.Default);
  }

  return (
    <>
      <form className="auth__card" onSubmit={onSubmit} noValidate>
        <FormNotice error={error} message={!error ? initialMessage : undefined} />
        {code === 'EMAIL_NOT_VERIFIED' && !resendState.ok && (
          <button
            type="button"
            className="link-btn"
            disabled={resending}
            onClick={() => {
              const fd = new FormData();
              fd.set('email', email);
              startTransition(() => resend(fd));
            }}
            style={{ alignSelf: 'flex-start', fontSize: '13.5px' }}
          >
            Reenviar correo de verificación
          </button>
        )}
        {resendState.message && <FormNotice message={resendState.message} />}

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
            value={email}
            onChange={(e) => setEmail(e.target.value)}
          />
        </div>
        <div className="field">
          <div className="auth__row">
            <label className="field__label" htmlFor="password">
              Contraseña
            </label>
            <Link href="/auth/forgot" style={{ fontSize: '12.5px' }}>
              ¿La olvidaste?
            </Link>
          </div>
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
        </div>
        <button type="submit" className="btn-primary btn-block" disabled={pending || !email || !password}>
          {pending ? 'Entrando…' : 'Iniciar sesión'}
        </button>
      </form>
    </>
  );
}
