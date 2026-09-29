'use client';

import { useState } from 'react';

import {
  IconBookmark,
  IconBookmarkFill,
  IconHeart,
  IconHeartFill,
  IconShare,
} from '@/components/icons';
import { copyLink, nativeShare } from '@/components/article/share';
import { useToast } from '@/components/article/Toast';
import { useViewer } from '@/components/ViewerProvider';

type Props = { postId: string; likes: number; title: string; url: string };

export function ArticleActions({ postId, likes, title, url }: Props) {
  const viewer = useViewer();
  const { show, toast } = useToast();
  const isLiked = viewer.likes.has(postId);
  const isBookmarked = viewer.bookmarks.has(postId);
  // `likes` viene del server e incluye el like propio si ya existía.
  const [initiallyLiked] = useState(() => viewer.likes.has(postId));
  const likeCount = likes - (initiallyLiked ? 1 : 0) + (isLiked ? 1 : 0);

  async function share() {
    const result = await nativeShare({ title, url });
    if (result === 'unsupported') {
      show((await copyLink(url)) ? 'Enlace copiado' : 'No pudimos copiar el enlace');
    }
  }

  return (
    <div className="article__actions">
      <button
        className={`icon-btn ${isLiked ? 'active' : ''}`}
        onClick={() => viewer.toggleLike(postId)}
        aria-label="Me gusta"
        aria-pressed={isLiked}
      >
        {isLiked ? <IconHeartFill size={14} /> : <IconHeart size={14} />}
        <span className="icon-btn__count">{likeCount}</span>
      </button>
      <button
        className={`icon-btn ${isBookmarked ? 'active' : ''}`}
        onClick={() => viewer.toggleBookmark(postId)}
        aria-label={isBookmarked ? 'Quitar de guardados' : 'Guardar'}
        aria-pressed={isBookmarked}
      >
        {isBookmarked ? <IconBookmarkFill size={14} /> : <IconBookmark size={14} />}
      </button>
      <button className="icon-btn" onClick={share} aria-label="Compartir">
        <IconShare size={14} />
      </button>
      {toast}
    </div>
  );
}
