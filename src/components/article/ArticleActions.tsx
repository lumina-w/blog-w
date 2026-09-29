'use client';

import { useEffect, useRef, useState } from 'react';

import {
  IconBookmark,
  IconBookmarkFill,
  IconCopy,
  IconFacebook,
  IconHeart,
  IconHeartFill,
  IconInstagram,
  IconLinkedin,
  IconShare,
  IconWhatsapp,
  IconX,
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
  const [shareOpen, setShareOpen] = useState(false);
  const shareRef = useRef<HTMLDivElement>(null);
  const likeCount = likes - (initiallyLiked ? 1 : 0) + (isLiked ? 1 : 0);

  const encodedTitle = encodeURIComponent(title);
  const encodedUrl = encodeURIComponent(url);
  const shareLinks = [
    { label: 'WhatsApp', Icon: IconWhatsapp, href: `https://wa.me/?text=${encodedTitle}%20${encodedUrl}` },
    { label: 'Facebook', Icon: IconFacebook, href: `https://www.facebook.com/sharer/sharer.php?u=${encodedUrl}` },
    { label: 'X', Icon: IconX, href: `https://x.com/intent/post?text=${encodedTitle}&url=${encodedUrl}` },
    { label: 'LinkedIn', Icon: IconLinkedin, href: `https://www.linkedin.com/sharing/share-offsite/?url=${encodedUrl}` },
  ];

  useEffect(() => {
    function closeMenu(event: MouseEvent) {
      if (!shareRef.current?.contains(event.target as Node)) setShareOpen(false);
    }
    function closeWithEscape(event: KeyboardEvent) {
      if (event.key === 'Escape') setShareOpen(false);
    }
    document.addEventListener('mousedown', closeMenu);
    document.addEventListener('keydown', closeWithEscape);
    return () => {
      document.removeEventListener('mousedown', closeMenu);
      document.removeEventListener('keydown', closeWithEscape);
    };
  }, []);

  async function shareInstagram() {
    const result = await nativeShare({ title, url });
    if (result === 'unsupported') {
      show((await copyLink(url)) ? 'Enlace copiado. Pégalo en Instagram.' : 'No pudimos copiar el enlace');
    }
    setShareOpen(false);
  }

  async function copy() {
    show((await copyLink(url)) ? 'Enlace copiado' : 'No pudimos copiar el enlace');
    setShareOpen(false);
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
      <div className="article__share" ref={shareRef}>
        <button
          className="icon-btn"
          onClick={() => setShareOpen((open) => !open)}
          aria-label="Compartir"
          aria-expanded={shareOpen}
          aria-haspopup="menu"
        >
          <IconShare size={14} />
        </button>
        {shareOpen && (
          <div className="article__share-menu" role="menu" aria-label="Compartir este post">
            {shareLinks.map(({ label, Icon, href }) => (
              <a key={label} href={href} target="_blank" rel="noopener noreferrer" role="menuitem" onClick={() => setShareOpen(false)}>
                <Icon size={15} /> {label}
              </a>
            ))}
            <button type="button" role="menuitem" onClick={shareInstagram}>
              <IconInstagram size={15} /> Instagram
            </button>
            <button type="button" role="menuitem" onClick={copy}>
              <IconCopy size={15} /> Copiar enlace
            </button>
          </div>
        )}
      </div>
      {toast}
    </div>
  );
}
