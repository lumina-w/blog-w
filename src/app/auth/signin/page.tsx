import type { Metadata } from 'next';
import Link from 'next/link';
import { redirect } from 'next/navigation';

import { AuthShell } from '@/components/auth/AuthShell';
import { OAuthButtons } from '@/components/auth/OAuthButtons';
import { SignInForm } from '@/components/auth/SignInForm';
import { enabledOAuthProviders } from '@/lib/auth';
import { getCurrentUser } from '@/lib/session';
import { safeCallbackUrl } from '@/lib/utils';

export const metadata: Metadata = { title: 'Iniciar sesión', robots: { index: false } };

type SearchParams = Promise<{ callbackUrl?: string; error?: string; email?: string; reset?: string; changed?: string }>;

export default async function SignInPage({ searchParams }: { searchParams: SearchParams }) {
  const params = await searchParams;
  const callbackUrl = safeCallbackUrl(params.callbackUrl);
  if (await getCurrentUser()) redirect(callbackUrl);

  return (
    <AuthShell
      kicker="Cuenta"
      title={
        <>
          Inicia <em>sesión</em>.
        </>
      }
      sub="Para dar like, guardar, comentar y publicar posts."
      foot={
        <>
          ¿No tienes cuenta?{' '}
          <Link href={`/auth/register?callbackUrl=${encodeURIComponent(callbackUrl)}`}>Crear cuenta</Link>
        </>
      }
    >
      <SignInForm
        callbackUrl={callbackUrl}
        initialEmail={params.email ?? ''}
        initialError={params.error}
        initialMessage={
          params.changed
            ? 'Contraseña actualizada. Cerramos tus sesiones abiertas: inicia sesión de nuevo.'
            : params.reset
              ? 'Contraseña actualizada. Ya puedes iniciar sesión.'
              : undefined
        }
      />
      {enabledOAuthProviders.length > 0 && (
        <div className="auth__card" style={{ marginTop: '12px', gap: '12px' }}>
          <OAuthButtons providers={enabledOAuthProviders} callbackUrl={callbackUrl} />
        </div>
      )}
    </AuthShell>
  );
}
