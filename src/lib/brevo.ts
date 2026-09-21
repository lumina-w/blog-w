import { BrevoClient } from '@getbrevo/brevo';

const brevo = new BrevoClient({ apiKey: process.env.BREVO_API_KEY ?? '' });

const SENDER = { name: 'Blog Lúmina W', email: 'no-reply@luminaw.co' };
const SITE_URL = process.env.NEXTAUTH_URL ?? 'https://blog.luminaw.co';

async function send(to: string, subject: string, htmlContent: string) {
  await brevo.transactionalEmails.sendTransacEmail({
    sender: SENDER,
    to: [{ email: to }],
    subject,
    htmlContent,
  });
}

export async function sendReplyNotification(params: {
  to: string;
  replierName: string;
  postSlug: string;
  postTitle: string;
}) {
  const { to, replierName, postSlug, postTitle } = params;
  await send(
    to,
    `${replierName} respondió tu comentario`,
    `<p><strong>${replierName}</strong> respondió tu comentario en
     <a href="${SITE_URL}/posts/${postSlug}">${postTitle}</a>.</p>`,
  );
}

export async function sendFollowNotification(params: {
  to: string;
  followerName: string;
  followerUsername: string;
}) {
  const { to, followerName, followerUsername } = params;
  await send(
    to,
    `${followerName} empezó a seguirte`,
    `<p><strong>${followerName}</strong> empezó a seguirte en el blog.
     <a href="${SITE_URL}/profile/${followerUsername}">Ver perfil</a>.</p>`,
  );
}

export async function sendFavoriteNotification(params: {
  to: string;
  fanName: string;
  postSlug: string;
  postTitle: string;
}) {
  const { to, fanName, postSlug, postTitle } = params;
  await send(
    to,
    `A ${fanName} le gustó tu post`,
    `<p><strong>${fanName}</strong> marcó como favorito
     <a href="${SITE_URL}/posts/${postSlug}">${postTitle}</a>.</p>`,
  );
}
