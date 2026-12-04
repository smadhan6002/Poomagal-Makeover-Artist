import { requireSupabase } from '@/lib/supabase';

export type StorageBucket = 'site-assets' | 'portfolio' | 'services';

const MAX_FILE_SIZE_BYTES = 5 * 1024 * 1024; // 5 MB

const STANDARD_IMAGE_TYPES = new Set([
  'image/jpeg',
  'image/png',
  'image/webp',
  'image/avif',
]);

const SITE_ASSET_TYPES = new Set([...STANDARD_IMAGE_TYPES, 'image/svg+xml']);

export interface UploadedAsset {
  publicUrl: string;
  storagePath: string;
}

export function validateImageFile(file: File, bucket: StorageBucket): string | null {
  const allowed = bucket === 'site-assets' ? SITE_ASSET_TYPES : STANDARD_IMAGE_TYPES;
  if (!allowed.has(file.type)) {
    return bucket === 'site-assets'
      ? 'Unsupported file type. Upload JPG, PNG, WebP, AVIF, or SVG images.'
      : 'Unsupported file type. Upload JPG, PNG, WebP, or AVIF images.';
  }

  if (file.size > MAX_FILE_SIZE_BYTES) {
    return 'File size exceeds 5 MB. Please compress or resize the image before uploading.';
  }

  return null;
}

export async function uploadStudioImage(
  file: File,
  bucket: StorageBucket,
  folder = 'uploads'
): Promise<UploadedAsset> {
  const validationError = validateImageFile(file, bucket);
  if (validationError) {
    throw new Error(validationError);
  }

  const client = requireSupabase();
  const extension = file.name.split('.').pop()?.toLowerCase() || 'jpg';
  const safeBaseName = file.name
    .replace(/\.[^/.]+$/, '')
    .toLowerCase()
    .replace(/[^a-z0-9]+/g, '-')
    .replace(/(^-|-$)/g, '')
    .slice(0, 48) || 'image';

  const randomTag = Math.random().toString(36).slice(2, 8);
  const storagePath = `${folder}/${Date.now()}-${randomTag}-${safeBaseName}.${extension}`;

  const { error: uploadError } = await client.storage
    .from(bucket)
    .upload(storagePath, file, {
      cacheControl: '3600',
      upsert: false,
      contentType: file.type,
    });

  if (uploadError) {
    throw new Error(uploadError.message || 'Image upload failed.');
  }

  const { data: publicData } = client.storage.from(bucket).getPublicUrl(storagePath);

  return {
    publicUrl: publicData.publicUrl,
    storagePath,
  };
}

export async function deleteStudioImage(
  bucket: StorageBucket,
  storagePath?: string | null
): Promise<void> {
  if (!storagePath) return;
  const client = requireSupabase();
  const { error } = await client.storage.from(bucket).remove([storagePath]);
  if (error) {
    throw new Error(error.message || 'Failed to delete stored image.');
  }
}
