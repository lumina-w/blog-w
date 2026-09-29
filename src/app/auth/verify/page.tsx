import type { Metadata } from 'next';
import Link from 'next/link';

import { AuthShell } from '@/components/auth/AuthShell';
import { VerifyForm } from '@/components/auth/VerifyForm';
import { peekToken } from '@/lib/tokens';

export const metadata: Metadata = { title: 'Verificar correo', robots: { index: false } };

export default async function VerifyPage({ searchParams }: { searchParams: Promise<{ token?: string }> }) {
  const token = (await searchParams).token ?? '';
  const email = await peekToken('verify', token);

  if (!email) {
    return (
      <AuthShell
        kicker="Verificación"
        title="Link vencido."
        sub="Este link de verificación no es válido o ya venció. Inicia sesión con tu correo y contraseña para pedir uno nuevo."
        foot={<Link href="/auth/signin">Ir a iniciar sesión</Link>}
      >
        {null}
      </AuthShell>
    );
  }

  return (
    <AuthShell
      kicker="Verificación"
      title={
        <>
          Activa tu <em>cuenta</em>.
        </>
      }
      sub="Confirma tu contraseña para verificar el correo y entrar."
    >
      <VerifyForm token={token} email={email} />
    </AuthShell>
  );
}
