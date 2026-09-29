'use client';

import { IconCopy, IconFacebook, IconInstagram, IconLinkedin, IconWhatsapp, IconX } from '@/components/icons';
import { copyLink, nativeShare } from '@/components/article/share';
import { useToast } from '@/components/article/Toast';

export function ShareCard({ title, url }: { title: string; url: string }) {
  const { show, toast } = useToast();
  const u = encodeURIComponent(url);
  const t = encodeURIComponent(title);

  const links = [
    { label: 'WhatsApp', Icon: IconWhatsapp, href: `https://wa.me/?text=${t}%20${u}` },
    { label: 'Facebook', Icon: IconFacebook, href: `https://www.facebook.com/sharer/sharer.php?u=${u}` },
    { label: 'X', Icon: IconX, href: `https://x.com/intent/post?text=${t}&url=${u}` },
    { label: 'LinkedIn', Icon: IconLinkedin, href: `https://www.linkedin.com/sharing/share-offsite/?url=${u}` },
  ];

  // Instagram no tiene link web para compartir una URL: se abre el menú
  // nativo del dispositivo (en el celular aparece Instagram si está
  // instalada). Sin menú nativo, se copia el enlace.
  async function shareInstagram() {
    const result = await nativeShare({ title, url });
    if (result === 'unsupported') {
      show((await copyLink(url)) ? 'Enlace copiado. Pégalo en Instagram.' : 'No pudimos copiar el enlace');
    }
  }

  async function copy() {
    show((await copyLink(url)) ? 'Enlace copiado' : 'No pudimos copiar el enlace');
  }

  return (
    <div className="share-card">
      <div className="share-card__label">Compartir</div>
      <div className="share-card__row">
        {links.map(({ label, Icon, href }) => (
          <a key={label} className="icon-btn" href={href} target="_blank" rel="noopener noreferrer">
            <Icon size={14} /> {label}
          </a>
        ))}
        <button className="icon-btn" onClick={shareInstagram}>
          <IconInstagram size={14} /> Instagram
        </button>
        <button className="icon-btn" onClick={copy}>
          <IconCopy size={14} /> Copiar
        </button>
      </div>
      {toast}
    </div>
  );
}
