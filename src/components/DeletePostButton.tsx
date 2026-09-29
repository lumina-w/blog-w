'use client';

import { useRouter } from 'next/navigation';
import { useState } from 'react';

export function DeletePostButton({ postId, title }: { postId: string; title: string }) {
  const router = useRouter();
  const [pending, setPending] = useState(false);
  return (
    <button
      type="button"
      className="comment__action"
      disabled={pending}
      onClick={async () => {
        if (!window.confirm(`¿Eliminar “${title}”? No se puede deshacer.`)) return;
        setPending(true);
        const res = await fetch(`/api/posts/${postId}`, { method: 'DELETE' }).catch(() => null);
        setPending(false);
        if (res?.ok) router.refresh();
      }}
    >
      Eliminar
    </button>
  );
}
