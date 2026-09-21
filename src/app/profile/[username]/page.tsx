import { getServerSession } from 'next-auth';
import Image from 'next/image';
import { notFound } from 'next/navigation';

import { PostCard } from '@/components/PostCard';
import { authOptions } from '@/lib/auth';
import { db, publicAuthorSelect } from '@/lib/db';
import type { PostWithAuthor } from '@/types';

export const dynamic = 'force-dynamic';

export default async function ProfilePage({ params }: { params: Promise<{ username: string }> }) {
  const { username } = await params;
  const session = await getServerSession(authOptions);

  const user = await db.user.findUnique({ where: { id: username }, select: publicAuthorSelect });
  if (!user) notFound();

  const [posts, followersCount, followingCount] = await Promise.all([
    db.post.findMany({
      where: { authorId: user.id, status: 'published' },
      orderBy: { publishedAt: 'desc' },
      include: { author: { select: publicAuthorSelect } },
    }) as Promise<PostWithAuthor[]>,
    db.follow.count({ where: { followingId: user.id } }),
    db.follow.count({ where: { followerId: user.id } }),
  ]);

  const isSelf = session?.user?.id === user.id;

  return (
    <div className="mx-auto max-w-4xl px-4 pt-16 pb-24 sm:px-6">
      <div className="flex flex-col items-center gap-4 text-center sm:flex-row sm:text-left">
        {user.avatar && (
          <Image
            src={user.avatar}
            alt={user.name}
            width={112}
            height={112}
            className="h-28 w-28 rounded-full object-cover"
          />
        )}
        <div>
          <h1 className="font-heading text-3xl font-bold text-text-primary">{user.name}</h1>
          {user.bio && <p className="mt-2 max-w-xl text-text-muted">{user.bio}</p>}
          {isSelf && <span className="mt-2 inline-block text-xs text-text-muted">Este es tu perfil</span>}
        </div>
      </div>

      <div className="mt-8 flex justify-center gap-8 border-y border-light py-4 sm:justify-start">
        <div className="text-center">
          <p className="font-heading text-lg font-semibold text-text-primary">{posts.length}</p>
          <p className="text-xs text-text-muted uppercase">Posts</p>
        </div>
        <div className="text-center">
          <p className="font-heading text-lg font-semibold text-text-primary">{followersCount}</p>
          <p className="text-xs text-text-muted uppercase">Seguidores</p>
        </div>
        <div className="text-center">
          <p className="font-heading text-lg font-semibold text-text-primary">{followingCount}</p>
          <p className="text-xs text-text-muted uppercase">Siguiendo</p>
        </div>
      </div>

      <div className="mt-12">
        {posts.length === 0 ? (
          <p className="text-center text-text-muted">Aún no hay posts publicados.</p>
        ) : (
          <div className="grid grid-cols-1 gap-6 sm:grid-cols-2">
            {posts.map((post) => (
              <PostCard key={post.id} post={post} />
            ))}
          </div>
        )}
      </div>
    </div>
  );
}
