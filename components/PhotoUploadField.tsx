'use client';

import { useRef, useState } from 'react';
import imageCompression from 'browser-image-compression';

interface PhotoUploadFieldProps {
  label: string;
  value: string | null;
  onChange: (url: string | null) => void;
}

export default function PhotoUploadField({
  label,
  value,
  onChange,
}: PhotoUploadFieldProps) {
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const inputRef = useRef<HTMLInputElement>(null);

  async function handleFile(file: File) {
    setLoading(true);
    setError(null);
    try {
      // Kompresi di browser: konversi ke WebP, target maksimal 200KB
      // sesuai spesifikasi PRD (Manajemen Foto Auto-Compress).
      const compressed = await imageCompression(file, {
        maxSizeMB: 0.2,
        maxWidthOrHeight: 1600,
        fileType: 'image/webp',
        useWebWorker: true,
      });

      const formData = new FormData();
      const namaFile = file.name.replace(/\.[^.]+$/, '') + '.webp';
      formData.append('file', compressed, namaFile);

      const res = await fetch('/api/upload', {
        method: 'POST',
        body: formData,
      });

      if (!res.ok) throw new Error('Upload gagal');
      const data = await res.json();
      onChange(data.url);
    } catch (err) {
      console.error(err);
      setError('Gagal upload foto. Coba lagi.');
    } finally {
      setLoading(false);
    }
  }

  return (
    <div>
      <label className="mb-1 block text-xs font-medium text-ink/70">
        {label}
      </label>
      <div className="flex items-center gap-3">
        {value ? (
          // eslint-disable-next-line @next/next/no-img-element
          <img
            src={value}
            alt={label}
            className="h-16 w-16 rounded-md border border-line object-cover"
          />
        ) : (
          <div className="flex h-16 w-16 items-center justify-center rounded-md border border-dashed border-line text-ink/30">
            <svg className="h-6 w-6" viewBox="0 0 24 24" fill="none">
              <path
                d="M4 16l4.6-4.6a2 2 0 012.8 0L16 16m-2-2 1.6-1.6a2 2 0 012.8 0L20 14M4 8h.01M6 4h12a2 2 0 012 2v12a2 2 0 01-2 2H6a2 2 0 01-2-2V6a2 2 0 012-2z"
                stroke="currentColor"
                strokeWidth="1.5"
                strokeLinecap="round"
                strokeLinejoin="round"
              />
            </svg>
          </div>
        )}

        <div className="flex flex-col gap-1">
          <button
            type="button"
            onClick={() => inputRef.current?.click()}
            disabled={loading}
            className="rounded-sm border border-accent px-3 py-1.5 text-xs font-semibold text-accent disabled:opacity-50"
          >
            {loading ? 'Mengunggah…' : value ? 'Ganti Foto' : 'Pilih Foto'}
          </button>
          {value && (
            <button
              type="button"
              onClick={() => onChange(null)}
              className="text-xs text-danger underline"
            >
              Hapus
            </button>
          )}
          {error && <span className="text-xs text-danger">{error}</span>}
        </div>

        <input
          ref={inputRef}
          type="file"
          accept="image/*"
          capture="environment"
          className="hidden"
          onChange={(e) => {
            const file = e.target.files?.[0];
            if (file) handleFile(file);
            e.target.value = '';
          }}
        />
      </div>
    </div>
  );
}
