export type ModerationResult = { status: 'published' | 'pending'; reason: string | null };

function blockedTerms() {
  return (process.env.MODERATION_BLOCKED_TERMS ?? 'spam,scam')
    .split(',')
    .map((term) => term.trim().toLowerCase())
    .filter(Boolean);
}

export function moderateComment(body: string): ModerationResult {
  const normalized = body.toLowerCase();
  const blocked = blockedTerms().find((term) => normalized.includes(term));
  if (blocked) return { status: 'pending', reason: `Término bloqueado: ${blocked}` };

  const linkCount = (body.match(/https?:\/\//gi) ?? []).length;
  const maxLinks = Number(process.env.MODERATION_MAX_LINKS ?? '2');
  if (linkCount > maxLinks) return { status: 'pending', reason: 'Demasiados enlaces' };

  return { status: 'published', reason: null };
}
