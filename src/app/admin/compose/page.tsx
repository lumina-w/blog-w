import { getServerSession } from 'next-auth';
import { redirect } from 'next/navigation';

import { ComposeForm } from '@/components/ComposeForm';
import { authOptions } from '@/lib/auth';

export const dynamic = 'force-dynamic';

export default async function ComposePage() {
  const session = await getServerSession(authOptions);

  if (!session) redirect('/auth/signin');
  if (session.user.email !== process.env.ADMIN_EMAIL) redirect('/');

  return (
    <div className="mx-auto max-w-3xl px-4 pt-16 pb-24 sm:px-6">
      <h1 className="mb-8 font-heading text-3xl font-bold text-text-primary">Nuevo post</h1>
      <ComposeForm />
    </div>
  );
}
