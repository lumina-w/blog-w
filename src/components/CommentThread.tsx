'use client';

import Image from 'next/image';
import { useSession } from 'next-auth/react';
import { useState } from 'react';

import type { CommentWithAuthor } from '@/types';

export function CommentThread({ postId, comments }: { postId: string; comments: CommentWithAuthor[] }) {
  return (
    <section aria-label="Comentarios" className="mt-12">
      <h2 className="mb-6 font-heading text-xl font-semibold text-text-primary">
        Comentarios ({comments.length})
      </h2>
      <CommentForm postId={postId} />
      <ul className="mt-8 flex flex-col gap-6">
        {comments.map((comment) => (
          <CommentNode key={comment.id} postId={postId} comment={comment} />
        ))}
      </ul>
    </section>
  );
}

function CommentNode({ postId, comment }: { postId: string; comment: CommentWithAuthor }) {
  const [replying, setReplying] = useState(false);

  return (
    <li className="flex flex-col gap-2">
      <div className="flex items-start gap-3">
        {comment.author.avatar && (
          <Image
            src={comment.author.avatar}
            alt={comment.author.name}
            width={32}
            height={32}
            className="h-8 w-8 rounded-full object-cover"
          />
        )}
        <div className="flex-1 rounded-xl border border-light bg-card p-4">
          <p className="font-heading text-sm font-semibold text-text-primary">{comment.author.name}</p>
          <p className="mt-1 text-sm text-text-muted">{comment.body}</p>
          <button
            type="button"
            onClick={() => setReplying((v) => !v)}
            className="link mt-2 text-xs!"
          >
            Responder
          </button>
        </div>
      </div>

      {replying && (
        <div className="ml-11">
          <CommentForm postId={postId} parentId={comment.id} onSubmitted={() => setReplying(false)} />
        </div>
      )}

      {comment.replies && comment.replies.length > 0 && (
        <ul className="ml-11 flex flex-col gap-4 border-l border-light pl-4">
          {comment.replies.map((reply) => (
            <CommentNode key={reply.id} postId={postId} comment={reply} />
          ))}
        </ul>
      )}
    </li>
  );
}

function CommentForm({
  postId,
  parentId,
  onSubmitted,
}: {
  postId: string;
  parentId?: string;
  onSubmitted?: () => void;
}) {
  const { data: session } = useSession();
  const [body, setBody] = useState('');
  const [pending, setPending] = useState(false);

  if (!session) {
    return <p className="text-sm text-text-muted">Inicia sesión para comentar.</p>;
  }

  async function handleSubmit(e: React.FormEvent) {
    e.preventDefault();
    if (!body.trim()) return;
    setPending(true);
    const res = await fetch('/api/comments', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ postId, parentId, body }),
    });
    setPending(false);
    if (res.ok) {
      setBody('');
      onSubmitted?.();
      window.location.reload();
    }
  }

  return (
    <form onSubmit={handleSubmit} className="flex flex-col gap-3">
      <textarea
        value={body}
        onChange={(e) => setBody(e.target.value)}
        placeholder={parentId ? 'Escribe tu respuesta' : 'Escribe un comentario'}
        rows={parentId ? 2 : 3}
        className="rounded-lg border border-light bg-card p-3 text-sm text-text-primary outline-none focus:border-brand"
      />
      <button type="submit" disabled={pending} className="btn-primary self-start">
        {parentId ? 'Responder' : 'Comentar'}
      </button>
    </form>
  );
}
