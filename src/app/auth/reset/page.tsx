import type { Metadata } from 'next';
import Link from 'next/link';

import { AuthShell } from '@/components/auth/AuthShell';
import { ResetForm } from '@/components/auth/ResetForm';
import { peekToken } from '@/lib/tokens';

export const metadata: Metadata = { title: 'Nueva contraseña', robots: { index: false } };

export default async function ResetPage({ searchParams }: { searchParams: Promise<{ token?: string }> }) {
  const token = (await searchParams).token ?? '';
  const email = await peekToken('reset', token);

  if (!email) {
    return (
      <AuthShell
        kicker="Cuenta"
        title="Link vencido."
        sub="Este link para restablecer la contraseña no es válido o ya venció."
        foot={<Link href="/auth/forgot">Pedir un link nuevo</Link>}
      >
        {null}
      </AuthShell>
    );
  }

  return (
    <AuthShell
      kicker="Cuenta"
      title={
        <>
          Nueva <em>contraseña</em>.
        </>
      }
      sub={`Para ${email}.`}
    >
      <ResetForm token={token} />
    </AuthShell>
  );
}
