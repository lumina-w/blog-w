import { getServerSession } from 'next-auth';

import { authOptions } from '@/lib/auth';

export async function getAdminSession() {
  const session = await getServerSession(authOptions);
  if (!session?.user?.email || session.user.email !== process.env.ADMIN_EMAIL) return null;
  return session;
}
