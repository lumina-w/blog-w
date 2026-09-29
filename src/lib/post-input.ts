import { isCategoryId } from '@/lib/categories';
import type { CurrentUser } from '@/lib/session';

/**
 * Qué hace el botón del editor:
 * - draft: guarda sin publicar ni enviar.
 * - submit: envía a revisión (pending). Lo que usan todas las cuentas que no
 *   son admin, también al editar un post ya publicado.
 * - publish: solo admin; publica directo (la admin es quien aprueba).
 */
export type WriteAction = 'draft' | 'submit' | 'publish';

export type PostInput = {
  title: string;
  description: string;
  body: string;
  category: string;
  tags: string[];
  cover: string | null;
};

const LIMITS = { title: 160, description: 300, body: 100_000, tags: 8, tag: 30, cover: 500 };

function str(value: unknown): string {
  return typeof value === 'string' ? value.trim() : '';
}

/** Valida y normaliza el cuerpo que manda el editor. */
export function parsePostInput(raw: Record<string, unknown>): { data?: PostInput; error?: string } {
  const title = str(raw.title);
  const description = str(raw.description);
  const body = typeof raw.body === 'string' ? raw.body.replace(/\r\n/g, '\n') : '';
  const category = str(raw.category);
  const cover = str(raw.cover);
  const tags = Array.isArray(raw.tags)
    ? [...new Set(raw.tags.map(str).filter(Boolean).map((t) => t.replace(/^#/, '').slice(0, LIMITS.tag)))].slice(
        0,
        LIMITS.tags,
      )
    : [];

  if (title.length < 3) return { error: 'El título es muy corto.' };
  if (title.length > LIMITS.title) return { error: `El título supera ${LIMITS.title} caracteres.` };
  if (description.length < 10) return { error: 'Escribe una descripción de al menos 10 caracteres.' };
  if (description.length > LIMITS.description) {
    return { error: `La descripción supera ${LIMITS.description} caracteres.` };
  }
  if (!body.trim()) return { error: 'El post no tiene contenido.' };
  if (body.length > LIMITS.body) return { error: 'El contenido es demasiado largo.' };
  if (!isCategoryId(category)) return { error: 'Elige una categoría.' };
  if (cover && (cover.length > LIMITS.cover || !/^(https:\/\/|\/(?!\/))/.test(cover))) {
    return { error: 'La portada debe ser una URL https o una ruta que empiece por /.' };
  }

  return { data: { title, description, body, category, tags, cover: cover || null } };
}

export function parseAction(value: unknown, user: CurrentUser): WriteAction | null {
  if (value === 'draft' || value === 'submit') return value;
  if (value === 'publish' && user.isAdmin) return 'publish';
  return null;
}
