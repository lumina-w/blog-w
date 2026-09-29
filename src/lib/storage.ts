import { randomUUID } from 'node:crypto';

import { createClient, type SupabaseClient } from '@supabase/supabase-js';

import { IMAGE_EXTENSION, IMAGE_KINDS, IMAGE_MIME, type ImageKind, type ImageType } from '@/lib/image-type';

/**
 * Supabase Storage para portadas, fotos de perfil e imágenes de los posts.
 * Se sube desde el server con la service role key (nunca llega al navegador);
 * el bucket debe ser público para que las URLs sirvan sin firma.
 */
export const STORAGE_BUCKET = process.env.SUPABASE_STORAGE_BUCKET || 'blog-lumina';

export function storageConfigured(): boolean {
  return Boolean(process.env.SUPABASE_URL && process.env.SUPABASE_SERVICE_ROLE_KEY);
}

let client: SupabaseClient | undefined;

function bucket() {
  client ??= createClient(process.env.SUPABASE_URL!, process.env.SUPABASE_SERVICE_ROLE_KEY!, {
    auth: { persistSession: false, autoRefreshToken: false },
  });
  return client.storage.from(STORAGE_BUCKET);
}

/** Sube una imagen a `<usuario>/<tipo>/<uuid>.<ext>` y devuelve su URL pública. */
export async function uploadImage(userId: string, kind: ImageKind, bytes: Uint8Array, type: ImageType) {
  const path = `${userId}/${kind}/${randomUUID()}.${IMAGE_EXTENSION[type]}`;
  const { error } = await bucket().upload(path, bytes, {
    contentType: IMAGE_MIME[type],
    cacheControl: '31536000',
    upsert: false,
  });
  if (error) throw error;
  return bucket().getPublicUrl(path).data.publicUrl;
}

/** Borra todo lo que subió un usuario (al eliminar su cuenta). Best effort: un fallo se registra y no frena el borrado. */
export async function removeUserUploads(userId: string): Promise<void> {
  if (!storageConfigured()) return;
  try {
    for (const kind of IMAGE_KINDS) {
      const { data } = await bucket().list(`${userId}/${kind}`, { limit: 1000 });
      const paths = (data ?? []).map((file) => `${userId}/${kind}/${file.name}`);
      if (paths.length > 0) await bucket().remove(paths);
    }
  } catch (error) {
    console.error('[storage] no se pudieron borrar las imágenes del usuario', error);
  }
}
