import { getAdminSession } from '@/lib/admin';
import { redirect } from 'next/navigation';
import { InvitationManager } from '@/components/InvitationManager';

export const dynamic = 'force-dynamic';

export default async function InvitationsPage() {
  if (!(await getAdminSession())) redirect('/auth/signin');
  return (
    <div className="mx-auto max-w-3xl px-4 pt-16 pb-24 sm:px-6">
      <h1 className="mb-8 font-heading text-3xl font-bold text-text-primary">Invitaciones</h1>
      <InvitationManager />
    </div>
  );
}
