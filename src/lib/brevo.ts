import { BrevoClient } from '@getbrevo/brevo';

const apiKey = process.env.BREVO_API_KEY ?? '';
const brevo = new BrevoClient({ apiKey });
const SITE_URL = process.env.NEXTAUTH_URL ?? 'https://blog.luminaw.co';
const SENDER = {
  name: process.env.BREVO_SENDER_NAME ?? 'Blog W · Lúmina W',
  email: process.env.BREVO_SENDER_EMAIL ?? 'no-reply@luminaw.co',
};

function escapeHtml(value: string): string {
  return value
    .replace(/&/g, '&amp;')
    .replace(/</g, '&lt;')
    .replace(/>/g, '&gt;')
    .replace(/"/g, '&quot;')
    .replace(/'/g, '&#39;');
}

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

async function send(to: string, subject: string, htmlContent: string) {
  if (!apiKey) {
    if (process.env.NODE_ENV !== 'production') {
      console.info(`[brevo:dev] Para ${to} · ${subject}`);
      return;
    }
    throw new Error('BREVO_API_KEY no está configurada');
  }
  await brevo.transactionalEmails.sendTransacEmail({ sender: SENDER, to: [{ email: to }], subject, htmlContent });
}

async function sendQuietly(to: string, subject: string, htmlContent: string) {
  try {
    await send(to, subject, htmlContent);
  } catch (error) {
    console.error('[brevo] envío fallido', error);
  }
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
    `${replierName} respondió tu comentario`,
    layout(
      'Alguien respondió tu comentario',
      `<p><strong>${escapeHtml(replierName)}</strong> respondió tu comentario en <strong>${escapeHtml(postTitle)}</strong>.</p>`,
      { href: `${SITE_URL}/posts/${encodeURIComponent(postSlug)}`, label: 'Ver publicación' },
    ),
  );
}

export async function sendFollowNotification(params: {
  to: string;
  followerName: string;
  followerUsername: string;
}) {
  const { to, followerName, followerUsername } = params;
  await sendQuietly(
    to,
    `${followerName} empezó a seguirte`,
    layout(
      'Tienes un nuevo seguidor',
      `<p><strong>${escapeHtml(followerName)}</strong> empezó a seguirte en el blog.</p>`,
      { href: `${SITE_URL}/profile/${encodeURIComponent(followerUsername)}`, label: 'Ver perfil' },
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
    `A ${fanName} le gustó tu post`,
    layout(
      'A alguien le gustó tu publicación',
      `<p><strong>${escapeHtml(fanName)}</strong> marcó como favorita tu publicación <strong>${escapeHtml(postTitle)}</strong>.</p>`,
      { href: `${SITE_URL}/posts/${encodeURIComponent(postSlug)}`, label: 'Ver publicación' },
    ),
  );
}
