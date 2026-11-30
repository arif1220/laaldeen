import { useState, useId } from 'react';
import { Upload, X, Image as ImageIcon } from 'lucide-react';
import { resolveMediaUrl, uploadAdminMedia } from '../../utils/apiClient';

interface MediaUploadFieldProps {
  label: string;
  value: string;
  onChange: (nextUrl: string) => void;
  onCommitted?: (nextUrl: string) => void | Promise<void>;
  token: string;
  helperText?: string;
  allowClear?: boolean;
  previewAspect?: 'square' | 'landscape';
}

function fileToBase64(file: File): Promise<string> {
  return new Promise((resolve, reject) => {
    const reader = new FileReader();
    reader.onload = () => resolve(String(reader.result ?? ''));
    reader.onerror = () => reject(new Error(`Unable to read "${file.name}".`));
    reader.readAsDataURL(file);
  });
}

export function MediaUploadField({
  label,
  value,
  onChange,
  onCommitted,
  token,
  helperText,
  allowClear = true,
  previewAspect = 'landscape',
}: MediaUploadFieldProps) {
  const inputId = useId();
  const [uploading, setUploading] = useState(false);
  const [error, setError] = useState<string | null>(null);

  const previewUrl = resolveMediaUrl(value);

  const handleFileChange = async (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    e.target.value = '';
    if (!file) return;

    if (!['image/jpeg', 'image/png', 'image/webp'].includes(file.type)) {
      setError('Please choose a JPG, PNG, or WebP image.');
      return;
    }
    if (file.size > 5 * 1024 * 1024) {
      setError('Image size must be 5 MB or less.');
      return;
    }

    setError(null);
    setUploading(true);
    try {
      const dataBase64 = await fileToBase64(file);
      const uploaded = await uploadAdminMedia(token, {
        name: file.name,
        mimeType: file.type,
        dataBase64,
      });
      onChange(uploaded.url);
      if (onCommitted) {
        await onCommitted(uploaded.url);
      }
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Upload failed.');
    } finally {
      setUploading(false);
    }
  };

  return (
    <div className="space-y-2">
      <div className="flex items-center justify-between gap-2">
        <label htmlFor={inputId} className="block text-xs font-medium text-[#271316]">
          {label}
        </label>
        {allowClear && value && (
          <button
            type="button"
            onClick={() => {
              onChange('');
              if (onCommitted) {
                void onCommitted('');
              }
            }}
            className="inline-flex items-center gap-1 text-[11px] text-[#9E1B2B] hover:underline"
          >
            <X className="w-3 h-3" />
            <span>Remove image</span>
          </button>
        )}
      </div>

      <div className="flex flex-col sm:flex-row gap-3 items-start">
        <div
          className={`shrink-0 border border-[#271316]/15 bg-[#FCFBF9] overflow-hidden flex items-center justify-center ${
            previewAspect === 'square' ? 'w-20 h-20' : 'w-28 h-20'
          }`}
        >
          {previewUrl ? (
            <img
              src={previewUrl}
              alt={label}
              className={`w-full h-full ${
                previewAspect === 'square' ? 'object-contain p-1' : 'object-cover'
              }`}
            />
          ) : (
            <ImageIcon className="w-5 h-5 text-[#66585A]/50" aria-hidden="true" />
          )}
        </div>

        <div className="flex-1 w-full space-y-2">
          <div className="flex flex-wrap items-center gap-2">
            <label
              htmlFor={inputId}
              className="inline-flex items-center gap-1.5 px-3.5 py-2 text-xs font-medium bg-[#681420] hover:bg-[#7A1A27] text-white rounded-[3px] cursor-pointer transition-colors"
            >
              <Upload className="w-3.5 h-3.5" aria-hidden="true" />
              <span>{uploading ? 'Uploading...' : 'Upload Image'}</span>
            </label>
            <input
              id={inputId}
              type="file"
              accept="image/jpeg,image/png,image/webp"
              disabled={uploading}
              onChange={handleFileChange}
              className="sr-only"
            />
            {helperText && <span className="text-[11px] text-[#66585A]">{helperText}</span>}
          </div>

          <input
            type="text"
            aria-label={`${label} path or URL`}
            value={value}
            onChange={(e) => onChange(e.target.value)}
            placeholder="/api/media/... or https://..."
            className="w-full px-3 py-1.5 text-xs bg-[#FCFBF9] border border-[#271316]/15 focus:border-[#681420] focus:outline-none"
          />
        </div>
      </div>

      {error && <p className="text-xs text-[#9E1B2B]">{error}</p>}
    </div>
  );
}
