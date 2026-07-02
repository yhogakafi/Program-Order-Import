'use client';

import { useState } from 'react';
import { TEMPLATE_PERTANYAAN, LABEL_KATEGORI } from '@/lib/translations';

export default function TranslatorPanel() {
  const [teksAsli, setTeksAsli] = useState('');
  const [hasilEng, setHasilEng] = useState('');
  const [hasilCmn, setHasilCmn] = useState('');
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);

  async function terjemahkan() {
    if (!teksAsli.trim()) return;
    setLoading(true);
    setError(null);
    try {
      const res = await fetch('/api/translate', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ teks: teksAsli }),
      });
      if (!res.ok) throw new Error('Gagal translate');
      const data = await res.json();
      setHasilEng(data.eng);
      setHasilCmn(data.cmn);
    } catch (err) {
      console.error(err);
      setError(
        'Gagal menerjemahkan otomatis. Cek koneksi, atau tulis manual.'
      );
    } finally {
      setLoading(false);
    }
  }

  function salin(teks: string) {
    navigator.clipboard.writeText(teks);
  }

  return (
    <div className="space-y-5">
      <div>
        <label className="mb-1 block text-xs font-medium text-ink/70">
          Tulis pesan (Bahasa Indonesia)
        </label>
        <textarea
          value={teksAsli}
          onChange={(e) => setTeksAsli(e.target.value)}
          rows={3}
          placeholder="Contoh: Apakah bisa kirim sample dulu sebelum order besar?"
          className="w-full rounded-sm border border-line px-3 py-2 text-sm"
        />
        <button
          type="button"
          onClick={terjemahkan}
          disabled={loading || !teksAsli.trim()}
          className="mt-2 rounded-sm bg-accent px-4 py-2 text-xs font-semibold text-white disabled:opacity-50"
        >
          {loading ? 'Menerjemahkan…' : 'Terjemahkan ke Inggris & Mandarin'}
        </button>
        {error && <p className="mt-1 text-xs text-danger">{error}</p>}

        {(hasilEng || hasilCmn) && (
          <div className="mt-3 space-y-2">
            {hasilEng && (
              <div className="rounded-sm border border-line bg-paper p-2">
                <div className="mb-1 flex items-center justify-between">
                  <span className="text-xs font-semibold text-ink/50">
                    English
                  </span>
                  <button
                    type="button"
                    onClick={() => salin(hasilEng)}
                    className="text-xs text-accent underline"
                  >
                    Salin
                  </button>
                </div>
                <p className="text-sm">{hasilEng}</p>
              </div>
            )}
            {hasilCmn && (
              <div className="rounded-sm border border-line bg-paper p-2">
                <div className="mb-1 flex items-center justify-between">
                  <span className="text-xs font-semibold text-ink/50">
                    中文 (Mandarin)
                  </span>
                  <button
                    type="button"
                    onClick={() => salin(hasilCmn)}
                    className="text-xs text-accent underline"
                  >
                    Salin
                  </button>
                </div>
                <p className="text-sm">{hasilCmn}</p>
              </div>
            )}
          </div>
        )}
      </div>

      <div>
        <span className="mb-2 block text-xs font-semibold uppercase tracking-wide text-ink/50">
          Template Pertanyaan Standar
        </span>
        <div className="space-y-3">
          {Object.entries(LABEL_KATEGORI).map(([kategori, label]) => (
            <div key={kategori}>
              <p className="mb-1 text-xs font-semibold text-accent">
                {label}
              </p>
              <div className="space-y-2">
                {TEMPLATE_PERTANYAAN.filter((t) => t.kategori === kategori).map(
                  (t) => (
                    <div
                      key={t.id}
                      className="rounded-sm border border-line bg-paper p-2 text-xs"
                    >
                      <p className="mb-1 text-ink">{t.idn}</p>
                      <p className="mb-0.5 flex items-center justify-between text-ink/60">
                        <span>{t.eng}</span>
                        <button
                          type="button"
                          onClick={() => salin(t.eng)}
                          className="ml-2 shrink-0 text-accent underline"
                        >
                          Salin
                        </button>
                      </p>
                      <p className="flex items-center justify-between text-ink/60">
                        <span>{t.cmn}</span>
                        <button
                          type="button"
                          onClick={() => salin(t.cmn)}
                          className="ml-2 shrink-0 text-accent underline"
                        >
                          Salin
                        </button>
                      </p>
                    </div>
                  )
                )}
              </div>
            </div>
          ))}
        </div>
      </div>
    </div>
  );
}
