import { SITE } from '@/lib/site';
import { escapeHtml } from '@/lib/utils';

/** Marca de Brevo que se reemplaza por el link de baja de cada destinatario. Toda campaña debe llevarla. */
export const UNSUBSCRIBE_TAG = '{{ unsubscribe }}';

export type NewsletterPost = {
  title: string;
  excerpt: string;
  url: string;
  authorName: string;
  categoryName: string;
  /** Portada real del post (https). Sin portada no se pinta imagen. */
  coverUrl?: string | null;
};

/** Solo URLs https de imagen: cualquier otra cosa no entra al correo. */
function safeImageUrl(value: string | null | undefined): string | null {
  if (!value) return null;
  try {
    const url = new URL(value);
    return url.protocol === 'https:' ? url.toString() : null;
  } catch {
    return null;
  }
}

/**
 * HTML del correo de un post para la lista de Brevo. Todo el texto de usuario
 * (título, resumen, nota) se escapa; el link de baja es obligatorio en una
 * campaña y lo resuelve Brevo por destinatario.
 */
export function buildNewsletterHtml(post: NewsletterPost, note?: string | null): string {
  const cover = safeImageUrl(post.coverUrl);
  const cleanNote = note?.trim();
  return `<div style="font-family:system-ui,-apple-system,'Segoe UI',sans-serif;max-width:560px;margin:0 auto;color:#0f0f12">
  <p style="font-weight:800;font-size:17px;letter-spacing:-0.02em">Lúmina W · <span style="color:#407bff">Blog</span></p>
  ${cleanNote ? `<p style="font-size:15px;line-height:1.6;white-space:pre-line">${escapeHtml(cleanNote)}</p>` : ''}
  ${cover ? `<p style="margin:20px 0"><a href="${escapeHtml(post.url)}"><img src="${escapeHtml(cover)}" alt="" width="560" style="display:block;width:100%;height:auto;border:0"></a></p>` : ''}
  <p style="font-family:ui-monospace,Menlo,monospace;font-size:11px;letter-spacing:0.08em;text-transform:uppercase;color:#8a8e95;margin:24px 0 8px">${escapeHtml(post.categoryName)} · ${escapeHtml(post.authorName)}</p>
  <h1 style="font-size:24px;line-height:1.2;letter-spacing:-0.02em;margin:0 0 12px">${escapeHtml(post.title)}</h1>
  <p style="font-size:15px;line-height:1.6;color:#5b5f66">${escapeHtml(post.excerpt)}</p>
  <p style="margin:28px 0"><a href="${escapeHtml(post.url)}" style="background:#407bff;color:#fff;padding:12px 20px;text-decoration:none;border-radius:2px;font-weight:500">Leer el artículo</a></p>
  <hr style="border:0;border-top:1px solid #e6e6e8;margin:32px 0 16px">
  <p style="font-size:12px;line-height:1.6;color:#8a8e95">Recibes este correo porque te suscribiste al blog de ${escapeHtml(SITE.brand)}. ${escapeHtml(SITE.brand)} · ${escapeHtml(SITE.location)}.<br><a href="${UNSUBSCRIBE_TAG}" style="color:#8a8e95">Cancelar suscripción</a></p>
</div>`;
}

/** Asunto y nombre interno de la campaña en Brevo. */
export function newsletterNames(title: string): { subject: string; campaignName: string } {
  const clean = title.trim();
  return { subject: clean.slice(0, 150), campaignName: `Blog W · ${clean}`.slice(0, 150) };
}

/** Versión para la prueba: sin la marca de Brevo, que solo se resuelve en una campaña real. */
export function forTestSend(html: string, siteUrl: string): string {
  return html.replaceAll(UNSUBSCRIBE_TAG, siteUrl);
}
