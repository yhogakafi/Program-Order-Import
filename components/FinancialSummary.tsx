'use client';

import { useState } from 'react';
import type { OrderFormData } from '@/lib/types';
import { hitungTotalOrder, formatRupiah, formatRmb } from '@/lib/calc';

interface FinancialSummaryProps {
  form: OrderFormData;
  onChange: (patch: Partial<OrderFormData>) => void;
}

export default function FinancialSummary({
  form,
  onChange,
}: FinancialSummaryProps) {
  const [loadingKurs, setLoadingKurs] = useState(false);
  const hasil = hitungTotalOrder(form);

  async function ambilSaranKurs() {
    setLoadingKurs(true);
    try {
      const res = await fetch('/api/kurs');
      const data = await res.json();
      if (data.kurs) {
        onChange({ kursRmbIdr: data.kurs });
      }
    } catch (err) {
      console.error(err);
    } finally {
      setLoadingKurs(false);
    }
  }

  return (
    <div className="space-y-4">
      <div className="grid grid-cols-2 gap-3">
        <div>
          <label className="mb-1 block text-xs font-medium text-ink/70">
            Kurs RMB → IDR
          </label>
          <input
            type="number"
            min={0}
            value={form.kursRmbIdr}
            onChange={(e) =>
              onChange({ kursRmbIdr: parseFloat(e.target.value) || 0 })
            }
            className="w-full rounded-sm border border-line px-3 py-2 text-sm"
          />
          <button
            type="button"
            onClick={ambilSaranKurs}
            disabled={loadingKurs}
            className="mt-1 text-xs text-accent underline disabled:opacity-50"
          >
            {loadingKurs ? 'Mengambil kurs…' : 'Isi kurs terbaru (saran)'}
          </button>
        </div>
        <div>
          <label className="mb-1 block text-xs font-medium text-ink/70">
            Biaya Impor / Pajak (%)
          </label>
          <input
            type="number"
            min={0}
            step={0.1}
            value={form.persenPajak}
            onChange={(e) =>
              onChange({ persenPajak: parseFloat(e.target.value) || 0 })
            }
            className="w-full rounded-sm border border-line px-3 py-2 text-sm"
          />
          <p className="mt-1 text-xs text-ink/40">
            Flat rate untuk seluruh total order
          </p>
        </div>
      </div>

      <div className="rounded-md border border-line bg-paper p-4">
        <dl className="space-y-1.5 text-sm">
          <Row label="Total SKU" value={String(hasil.totalSku)} />
          <Row label="Total Varian" value={String(hasil.totalVarian)} />
          <Row
            label="Total Kuantitas"
            value={`${hasil.totalKuantitasLusin} lusin`}
          />
          <Row
            label="Biaya Impor/Pajak"
            value={formatRmb(hasil.biayaImporRmb)}
          />
        </dl>
        <div className="mt-3 border-t border-line pt-3">
          <div className="flex items-baseline justify-between">
            <span className="font-display text-sm font-bold text-ink">
              Grand Total
            </span>
            <span className="font-display text-lg font-bold text-gold">
              {formatRmb(hasil.grandTotalRmb)}
            </span>
          </div>
          <div className="text-right text-sm font-semibold text-ink/70">
            {formatRupiah(hasil.grandTotalIdr)}
          </div>
        </div>
      </div>
    </div>
  );
}

function Row({ label, value }: { label: string; value: string }) {
  return (
    <div className="flex justify-between">
      <dt className="text-ink/60">{label}</dt>
      <dd className="font-medium text-ink">{value}</dd>
    </div>
  );
}
