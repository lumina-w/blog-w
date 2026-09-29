import type { Metadata } from 'next';
import Link from 'next/link';
import { redirect } from 'next/navigation';

import { AuthShell } from '@/components/auth/AuthShell';
import { OAuthButtons } from '@/components/auth/OAuthButtons';
import { RegisterForm } from '@/components/auth/RegisterForm';
import { enabledOAuthProviders } from '@/lib/auth';
import { db } from '@/lib/db';
import { getCurrentUser } from '@/lib/session';
import { hashToken } from '@/lib/tokens';

export const metadata: Metadata = { title: 'Invitación', robots: { index: false } };

export default async function InvitePage({ params }: { params: Promise<{ token: string }> }) {
  const { token } = await params;
  if (await getCurrentUser()) redirect('/');

  const invitation = await db.invitation.findUnique({ where: { token: hashToken(token) } });
  const valid = invitation && !invitation.used && invitation.expiresAt > new Date();

  if (!valid) {
    return (
      <AuthShell
        kicker="Invitación"
        title="Invitación no válida."
        sub="Este link de invitación ya se usó o venció. Puedes crear una cuenta normal o pedir una nueva invitación."
        foot={<Link href="/auth/register">Crear cuenta</Link>}
      >
        {null}
      </AuthShell>
    );
  }

  const existing = await db.user.findUnique({
    where: { email: invitation.email },
    select: { emailVerified: true },
  });
  if (existing?.emailVerified) {
    redirect(`/auth/signin?email=${encodeURIComponent(invitation.email)}`);
  }

  return (
    <AuthShell
      kicker="Invitación"
      title={
        <>
          Te invitaron al <em>blog</em>.
        </>
      }
      sub={`Crea tu cuenta para ${invitation.email}. Tus posts pasan por revisión antes de publicarse.`}
    >
      <RegisterForm callbackUrl="/" invite={{ token, email: invitation.email }} />
      {enabledOAuthProviders.length > 0 && (
        <div className="auth__card" style={{ marginTop: '12px', gap: '12px' }}>
          <OAuthButtons providers={enabledOAuthProviders} callbackUrl="/" />
        </div>
      )}
    </AuthShell>
  );
}
