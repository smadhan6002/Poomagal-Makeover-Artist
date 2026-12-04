import { useRef, useState } from 'react';
import { ImagePlus, Loader2, Trash2, UploadCloud } from 'lucide-react';
import { uploadStudioImage, type StorageBucket } from '@/services/storageService';

interface ImageUploaderFieldProps {
  label: string;
  bucket: StorageBucket;
  folder: string;
  value: string;
  onChange: (publicUrl: string, storagePath?: string | null) => void;
  helperText?: string;
}

export function ImageUploaderField({
  label,
  bucket,
  folder,
  value,
  onChange,
  helperText,
}: ImageUploaderFieldProps) {
  const inputRef = useRef<HTMLInputElement | null>(null);
  const [isUploading, setIsUploading] = useState(false);
  const [uploadError, setUploadError] = useState('');

  const handleFileChange = async (fileList: FileList | null) => {
    const file = fileList?.[0];
    if (!file) return;

    setUploadError('');
    setIsUploading(true);
    try {
      const uploaded = await uploadStudioImage(file, bucket, folder);
      onChange(uploaded.publicUrl, uploaded.storagePath);
    } catch (err) {
      setUploadError(err instanceof Error ? err.message : 'Upload failed.');
    } finally {
      setIsUploading(false);
      if (inputRef.current) inputRef.current.value = '';
    }
  };

  return (
    <div className="space-y-2.5">
      <label className="block text-xs font-medium uppercase tracking-[0.14em] text-[#302520]">
        {label}
      </label>

      <div className="flex flex-col gap-4 rounded-xl border border-[#E5D9CD] bg-[#F8F5F0]/60 p-4 sm:flex-row sm:items-center">
        <div className="flex h-24 w-28 shrink-0 items-center justify-center overflow-hidden rounded-lg border border-[#E5D9CD] bg-white">
          {value ? (
            <img src={value} alt={label} className="h-full w-full object-cover" />
          ) : (
            <ImagePlus className="h-6 w-6 text-[#C5A16B]" />
          )}
        </div>

        <div className="min-w-0 flex-1 space-y-2.5">
          <div className="flex flex-wrap items-center gap-2">
            <input
              ref={inputRef}
              type="file"
              accept="image/jpeg,image/png,image/webp,image/avif,image/svg+xml"
              onChange={(e) => void handleFileChange(e.target.files)}
              className="hidden"
            />
            <button
              type="button"
              disabled={isUploading}
              onClick={() => inputRef.current?.click()}
              className="inline-flex items-center gap-2 rounded-full bg-[#302520] px-4 py-2 text-xs font-medium uppercase tracking-[0.14em] text-[#F8F5F0] hover:bg-[#B98278] disabled:opacity-60"
            >
              {isUploading ? (
                <>
                  <Loader2 className="h-3.5 w-3.5 animate-spin" />
                  <span>Uploading...</span>
                </>
              ) : (
                <>
                  <UploadCloud className="h-3.5 w-3.5" />
                  <span>Upload Image</span>
                </>
              )}
            </button>

            {value && (
              <button
                type="button"
                onClick={() => onChange('', null)}
                className="inline-flex items-center gap-1.5 rounded-full border border-[#E5D9CD] bg-white px-3.5 py-2 text-xs text-rose-700 hover:border-rose-300"
              >
                <Trash2 className="h-3.5 w-3.5" />
                <span>Clear</span>
              </button>
            )}
          </div>

          <input
            type="url"
            value={value}
            onChange={(e) => onChange(e.target.value, undefined)}
            placeholder="Or paste image URL (/images/... or https://...)"
            className="w-full rounded-lg border border-[#E5D9CD] bg-white px-3 py-2 text-xs text-[#302520] placeholder:text-[#302520]/40 focus:border-[#C5A16B] focus:outline-none"
          />

          {helperText && <p className="text-[11px] text-[#302520]/65">{helperText}</p>}
          {uploadError && <p className="text-xs text-rose-700">{uploadError}</p>}
        </div>
      </div>
    </div>
  );
}
