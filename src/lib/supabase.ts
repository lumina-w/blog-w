import { createClient } from '@supabase/supabase-js';

export const supabase = createClient(
  process.env.SUPABASE_URL!,
  process.env.SUPABASE_ANON_KEY!,
);

export const STORAGE_BUCKET =
  process.env.SUPABASE_STORAGE_BUCKET ?? 'blog-lumina';

export async function uploadToStorage(path: string, file: File) {
  const { data, error } = await supabase.storage
    .from(STORAGE_BUCKET)
    .upload(path, file, { upsert: true });

  if (error) throw error;

  return supabase.storage.from(STORAGE_BUCKET).getPublicUrl(data.path).data
    .publicUrl;
}
