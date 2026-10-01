'use client';

import { useRouter } from 'next/navigation';
import { useState } from 'react';

import { useT } from '@/i18n/client';
import { fmt } from '@/i18n/format';

export function DeletePostButton({ postId, title }: { postId: string; title: string }) {
  const router = useRouter();
  const t = useT().account.deletePost;
  const [pending, setPending] = useState(false);
  return (
    <button
      type="button"
      className="comment__action"
      disabled={pending}
      onClick={async () => {
        if (!window.confirm(fmt(t.confirm, { title }))) return;
        setPending(true);
        const res = await fetch(`/api/posts/${postId}`, { method: 'DELETE' }).catch(() => null);
        setPending(false);
        if (res?.ok) router.refresh();
      }}
    >
      {t.action}
    </button>
  );
}
