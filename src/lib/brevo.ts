import { BrevoClient } from '@getbrevo/brevo';

import { defaultSender, newsletterSender, type Sender } from '@/lib/senders';
import { SITE_URL } from '@/lib/site';
import { escapeHtml } from '@/lib/utils';

const apiKey = process.env.BREVO_API_KEY ?? '';
const brevo = new BrevoClient({ apiKey });

const SENDER = defaultSender();
const NEWSLETTER_SENDER = newsletterSender();

function layout(title: string, body: string, cta?: { href: string; label: string }) {
  const button = cta
    ? `<p style="margin:28px 0"><a href="${escapeHtml(cta.href)}" style="background:#407bff;color:#fff;padding:12px 20px;text-decoration:none;border-radius:2px;font-weight:500">${escapeHtml(cta.label)}</a></p>
       <p style="font-size:12px;color:#8a8e95">Si el botón no funciona, copia este link en tu navegador:<br>${escapeHtml(cta.href)}</p>`
    : '';
  return `<div style="font-family:system-ui,-apple-system,'Segoe UI',sans-serif;max-width:520px;margin:0 auto;color:#0f0f12">
    <p style="font-weight:800;font-size:17px;letter-spacing:-0.02em">Lúmina W · <span style="color:#407bff">Blog</span></p>
    <h1 style="font-size:22px;letter-spacing:-0.02em">${escapeHtml(title)}</h1>
    ${body}
    ${button}
  </div>`;
}

async function send(to: string, subject: string, htmlContent: string, sender: Sender = SENDER) {
  if (!apiKey) {
    // Sin API key (desarrollo local) no se envía nada: el link queda en la
    // consola del server para poder probar los flujos.
    if (process.env.NODE_ENV !== 'production') {
      console.info(`[brevo:dev] Para ${to} · ${subject}\n${htmlContent.match(/href="([^"]+)"/)?.[1] ?? htmlContent.replace(/<[^>]+>/g, ' ').replace(/\s+/g, ' ').trim()}`);
      return;
    }
    throw new Error('BREVO_API_KEY no está configurada');
  }
  await brevo.transactionalEmails.sendTransacEmail({
    sender,
    to: [{ email: to }],
    subject,
    htmlContent,
  });
}

/** Notificaciones secundarias: un fallo de Brevo no debe tumbar la acción del usuario. */
async function sendQuietly(to: string, subject: string, htmlContent: string) {
  try {
    await send(to, subject, htmlContent);
  } catch (error) {
    console.error('[brevo] envío fallido', error);
  }
}

export async function sendVerificationEmail(to: string, token: string) {
  const href = `${SITE_URL}/auth/verify?token=${encodeURIComponent(token)}`;
  await send(
    to,
    'Verifica tu correo · Blog W',
    layout(
      'Confirma tu correo',
      '<p>Gracias por crear tu cuenta en el blog de Lúmina W. Confirma que este correo es tuyo para poder iniciar sesión. El link vence en 24 horas.</p>',
      { href, label: 'Verificar correo' },
    ),
  );
}

export async function sendPasswordResetEmail(to: string, token: string) {
  const href = `${SITE_URL}/auth/reset?token=${encodeURIComponent(token)}`;
  await send(
    to,
    'Restablece tu contraseña · Blog W',
    layout(
      'Restablece tu contraseña',
      '<p>Alguien pidió restablecer la contraseña de tu cuenta. Si fuiste tú, usa el botón. El link vence en 1 hora. Si no fuiste tú, ignora este correo: tu contraseña no cambia.</p>',
      { href, label: 'Elegir nueva contraseña' },
    ),
  );
}

export async function sendPasswordCodeEmail(to: string, code: string) {
  await send(
    to,
    'Tu código para crear contraseña · Blog W',
    layout(
      'Tu código de verificación',
      `<p>Usa este código para crear la contraseña de tu cuenta. Vence en 10 minutos.</p>
       <p style="font-family:ui-monospace,Menlo,monospace;font-size:28px;letter-spacing:0.18em;font-weight:700;background:#f2f4f8;padding:14px 18px;display:inline-block;margin:8px 0">${escapeHtml(code)}</p>
       <p>Si no lo pediste tú, ignora este correo: tu cuenta sigue igual.</p>`,
    ),
  );
}

export async function sendReplyNotification(params: {
  to: string;
  replierName: string;
  postSlug: string;
  postTitle: string;
}) {
  const { to, replierName, postSlug, postTitle } = params;
  await sendQuietly(
    to,
    `${replierName} respondió en el blog`,
    layout(
      'Tienes una respuesta nueva',
      `<p><strong>${escapeHtml(replierName)}</strong> comentó en “${escapeHtml(postTitle)}”.</p>`,
      { href: `${SITE_URL}/posts/${postSlug}#comentarios`, label: 'Ver comentario' },
    ),
  );
}

export async function sendFollowNotification(params: { to: string; followerName: string; followerUsername: string }) {
  const { to, followerName, followerUsername } = params;
  await sendQuietly(
    to,
    `${followerName} empezó a seguirte`,
    layout(
      'Tienes un seguidor nuevo',
      `<p><strong>${escapeHtml(followerName)}</strong> empezó a seguirte en el blog.</p>`,
      {
        href: `${SITE_URL}/profile/${followerUsername}`,
        label: 'Ver perfil',
      },
    ),
  );
}

export async function sendFavoriteNotification(params: {
  to: string;
  fanName: string;
  postSlug: string;
  postTitle: string;
}) {
  const { to, fanName, postSlug, postTitle } = params;
  await sendQuietly(
    to,
    `${fanName} guardó tu post`,
    layout('Guardaron tu post', `<p><strong>${escapeHtml(fanName)}</strong> guardó “${escapeHtml(postTitle)}”.</p>`, {
      href: `${SITE_URL}/posts/${postSlug}`,
      label: 'Ver post',
    }),
  );
}

function newsletterListId(): number | null {
  const listId = Number(process.env.BREVO_NEWSLETTER_LIST_ID);
  return Number.isInteger(listId) && listId > 0 ? listId : null;
}

/** ¿Hay API key y lista para suscribir y enviar la newsletter? */
export function newsletterConfigured(): boolean {
  return Boolean(apiKey) && newsletterListId() !== null;
}

/**
 * Correo de prueba de un post, solo a la persona que lo pide (no crea campaña
 * en Brevo). Sale con el remitente de la newsletter, así la prueba también
 * comprueba que ese remitente está aceptado.
 */
export async function sendNewsletterTest(to: string, subject: string, html: string) {
  await send(to, `[Prueba] ${subject}`, html, NEWSLETTER_SENDER);
}

/**
 * Crea la campaña en Brevo para toda la lista y la envía ahora. Devuelve el
 * id de la campaña. Es irreversible: una vez enviada no se puede recuperar.
 */
export async function sendNewsletterCampaign(params: {
  name: string;
  subject: string;
  previewText: string;
  html: string;
}): Promise<number> {
  const listId = newsletterListId();
  if (!apiKey || listId === null) throw new Error('La newsletter no está configurada');
  const { id } = await brevo.emailCampaigns.createEmailCampaign({
    name: params.name,
    subject: params.subject,
    previewText: params.previewText.slice(0, 200),
    sender: NEWSLETTER_SENDER,
    htmlContent: params.html,
    recipients: { listIds: [listId] },
    tag: 'blog-w',
  });
  await brevo.emailCampaigns.sendEmailCampaignNow({ campaignId: id });
  return id;
}

export type NewsletterResult = 'ok' | 'not_configured' | 'error';

export async function subscribeToNewsletter(email: string): Promise<NewsletterResult> {
  const listId = newsletterListId();
  if (!apiKey || listId === null) return 'not_configured';
  try {
    await brevo.contacts.createContact({ email, listIds: [listId], updateEnabled: true });
    return 'ok';
  } catch (error) {
    console.error('[brevo] suscripción fallida', error);
    return 'error';
  }
}
