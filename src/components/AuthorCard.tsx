'use client';

import Image from 'next/image';
import Link from 'next/link';
import { useSession } from 'next-auth/react';
import { useState } from 'react';

import type { PublicUser } from '@/types';

export function AuthorCard({
  author,
  isFollowing: initialIsFollowing,
}: {
  author: PublicUser;
  isFollowing: boolean;
}) {
  const { data: session } = useSession();
  const [isFollowing, setIsFollowing] = useState(initialIsFollowing);
  const [pending, setPending] = useState(false);

  const isSelf = session?.user?.id === author.id;

  async function toggleFollow() {
    setPending(true);
    const method = isFollowing ? 'DELETE' : 'POST';
    const res = await fetch(`/api/follow/${author.id}`, { method });
    if (res.ok) setIsFollowing(!isFollowing);
    setPending(false);
  }

  return (
    <div className="flex items-center justify-between gap-4 rounded-2xl border border-light bg-card p-5">
      <Link href={`/profile/${author.username}`} className="flex items-center gap-3">
        {author.avatar && (
          <Image
            src={author.avatar}
            alt={author.name}
            width={48}
            height={48}
            className="h-12 w-12 rounded-full object-cover"
          />
        )}
        <div>
          <p className="font-heading text-sm font-semibold text-text-primary">{author.name}</p>
          {author.bio && <p className="text-sm text-text-muted">{author.bio}</p>}
        </div>
      </Link>

      {session && !isSelf && (
        <button
          type="button"
          onClick={toggleFollow}
          disabled={pending}
          className={isFollowing ? 'btn-ghost' : 'btn-primary'}
        >
          {isFollowing ? 'Siguiendo' : 'Seguir'}
        </button>
      )}
    </div>
  );
}
