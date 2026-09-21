import { InviteForm } from '@/components/InviteForm';
import { db } from '@/lib/db';

export const dynamic = 'force-dynamic';

export default async function InvitePage({ params }: { params: Promise<{ token: string }> }) {
  const { token } = await params;
  const invitation = await db.invitation.findUnique({ where: { token } });
  const isValid = invitation && !invitation.used && invitation.expiresAt > new Date();

  if (!isValid) {
    return (
      <div className="mx-auto max-w-sm px-4 pt-24 pb-24 text-center sm:px-6">
        <h1 className="font-heading text-2xl font-bold text-text-primary">Invitación no válida</h1>
        <p className="mt-2 text-text-muted">Este link ya no funciona. Pide una invitación nueva.</p>
      </div>
    );
  }

  return (
    <div className="mx-auto max-w-sm px-4 pt-24 pb-24 sm:px-6">
      <h1 className="mb-2 text-center font-heading text-3xl font-bold text-text-primary">Crear cuenta</h1>
      <p className="mb-8 text-center text-sm text-text-muted">Invitación para {invitation.email}</p>
      <InviteForm token={token} />
    </div>
  );
}
