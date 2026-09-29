import type { Metadata } from 'next';
import Link from 'next/link';
import { redirect } from 'next/navigation';

import { AuthShell } from '@/components/auth/AuthShell';
import { OAuthButtons } from '@/components/auth/OAuthButtons';
import { RegisterForm } from '@/components/auth/RegisterForm';
import { enabledOAuthProviders } from '@/lib/auth';
import { getCurrentUser } from '@/lib/session';
import { safeCallbackUrl } from '@/lib/utils';

export const metadata: Metadata = { title: 'Crear cuenta', robots: { index: false } };

export default async function RegisterPage({ searchParams }: { searchParams: Promise<{ callbackUrl?: string }> }) {
  const callbackUrl = safeCallbackUrl((await searchParams).callbackUrl);
  if (await getCurrentUser()) redirect(callbackUrl);

  return (
    <AuthShell
      kicker="Cuenta"
      title={
        <>
          Crea tu <em>cuenta</em>.
        </>
      }
      sub="Con una cuenta puedes dar like, guardar posts, comentar y enviar tus propios posts a revisión."
      foot={
        <>
          ¿Ya tienes cuenta? <Link href={`/auth/signin?callbackUrl=${encodeURIComponent(callbackUrl)}`}>Inicia sesión</Link>
        </>
      }
    >
      <RegisterForm callbackUrl={callbackUrl} />
      {enabledOAuthProviders.length > 0 && (
        <div className="auth__card" style={{ marginTop: '12px', gap: '12px' }}>
          <OAuthButtons providers={enabledOAuthProviders} callbackUrl={callbackUrl} />
        </div>
      )}
    </AuthShell>
  );
}
