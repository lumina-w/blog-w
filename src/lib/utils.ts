/** Genera un slug URL-safe desde un título, normalizando acentos españoles. */
export function slugify(title: string): string {
  return title
    .normalize('NFD')
    .replace(/[̀-ͯ]/g, '')
    .toLowerCase()
    .trim()
    .replace(/[^a-z0-9\s-]/g, '')
    .replace(/\s+/g, '-')
    .replace(/-+/g, '-');
}

const USERNAME_REGEX = /^[a-z0-9-]{3,20}$/;

/** Normaliza un nombre a un username slug-friendly: minúsculas, sin acentos, espacios → guiones. */
export function normalizeUsername(input: string): string {
  return slugify(input).slice(0, 20);
}

/** Alfanumérico + guión, 3-20 caracteres. */
export function isValidUsername(username: string): boolean {
  return USERNAME_REGEX.test(username);
}

const WORDS_PER_MINUTE = 200;
const MIN_READ_TIME = 3;

/** Read time estimado a partir del cuerpo del post: words / 200, mínimo 3 min. */
export function calculateReadTime(body: string): number {
  const words = body.trim().split(/\s+/).filter(Boolean).length;
  return Math.max(MIN_READ_TIME, Math.ceil(words / WORDS_PER_MINUTE));
}
