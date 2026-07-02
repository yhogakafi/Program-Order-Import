'use client';

import { useEffect, useState, useCallback } from 'react';
import Link from 'next/link';
import type { OrderSummary } from '@/lib/types';
import { formatRupiah, formatRmb } from '@/lib/calc';

export default function HistoryList() {
  const [supplier, setSupplier] = useState('');
  const [sku, setSku] = useState('');
  const [dariTanggal, setDariTanggal] = useState('');
  const [sampaiTanggal, setSampaiTanggal] = useState('');
  const [hasil, setHasil] = useState<OrderSummary[]>([]);
  const [loading, setLoading] = useState(false);

  const cari = useCallback(async () => {
    setLoading(true);
    try {
      const params = new URLSearchParams();
      if (supplier) params.set('supplier', supplier);
      if (sku) params.set('sku', sku);
      if (dariTanggal) params.set('dari', dariTanggal);
      if (sampaiTanggal) params.set('sampai', sampaiTanggal);

      const res = await fetch(`/api/orders?${params.toString()}`);
      const data = await res.json();
      setHasil(data.orders || []);
    } catch (err) {
      console.error(err);
    } finally {
      setLoading(false);
    }
  }, [supplier, sku, dariTanggal, sampaiTanggal]);

  useEffect(() => {
    cari();
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

  return (
    <div>
      <h1 className="font-display mb-4 text-xl font-bold text-ink">
        Riwayat Order
      </h1>

      <div className="mb-5 space-y-3 rounded-md border border-line bg-white p-4">
        <div>
          <label className="mb-1 block text-xs font-medium text-ink/70">
            Nama Supplier
          </label>
          <input
            type="text"
            value={supplier}
            onChange={(e) => setSupplier(e.target.value)}
            className="w-full rounded-sm border border-line px-3 py-2 text-sm"
            placeholder="Cari nama supplier…"
          />
        </div>
        <div>
          <label className="mb-1 block text-xs font-medium text-ink/70">
            SKU
          </label>
          <input
            type="text"
            value={sku}
            onChange={(e) => setSku(e.target.value)}
            className="w-full rounded-sm border border-line px-3 py-2 text-sm"
            placeholder="Cari SKU…"
          />
        </div>
        <div className="grid grid-cols-2 gap-2">
          <div>
            <label className="mb-1 block text-xs font-medium text-ink/70">
              Dari Tanggal
            </label>
            <input
              type="date"
              value={dariTanggal}
              onChange={(e) => setDariTanggal(e.target.value)}
              className="w-full rounded-sm border border-line px-3 py-2 text-sm"
            />
          </div>
          <div>
            <label className="mb-1 block text-xs font-medium text-ink/70">
              Sampai Tanggal
            </label>
            <input
              type="date"
              value={sampaiTanggal}
              onChange={(e) => setSampaiTanggal(e.target.value)}
              className="w-full rounded-sm border border-line px-3 py-2 text-sm"
            />
          </div>
        </div>
        <button
          type="button"
          onClick={cari}
          disabled={loading}
          className="w-full rounded-sm bg-accent py-2.5 text-sm font-semibold text-white disabled:opacity-50"
        >
          {loading ? 'Mencari…' : 'Cari'}
        </button>
      </div>

      <div className="space-y-2">
        {hasil.length === 0 && !loading && (
          <p className="text-center text-sm text-ink/40">
            Belum ada order yang cocok.
          </p>
        )}
        {hasil.map((o) => (
          <div
            key={o.id}
            className="rounded-md border border-line bg-white p-3"
          >
            <div className="flex items-start justify-between">
              <div>
                <p className="font-display text-sm font-bold text-ink">
                  {o.supplierNama}
                </p>
                <p className="text-xs text-ink/50">
                  {new Date(o.tanggalOrder).toLocaleDateString('id-ID', {
                    day: 'numeric',
                    month: 'short',
                    year: 'numeric',
                  })}{' '}
                  · {o.totalSku} SKU · {o.totalVarian} varian
                </p>
              </div>
              <div className="text-right">
                <p className="text-sm font-semibold text-gold">
                  {formatRmb(o.grandTotalRmb)}
                </p>
                <p className="text-xs text-ink/50">
                  {formatRupiah(o.grandTotalIdr)}
                </p>
              </div>
            </div>
            <div className="mt-2 flex gap-2 border-t border-line pt-2">
              <a
                href={`/api/export/pdf?orderId=${o.id}`}
                className="flex-1 rounded-sm border border-line py-1.5 text-center text-xs font-medium text-ink/70"
              >
                Lihat PDF
              </a>
              <Link
                href={`/?reorderId=${o.id}`}
                className="flex-1 rounded-sm bg-accent/10 py-1.5 text-center text-xs font-semibold text-accent"
              >
                Re-Order
              </Link>
            </div>
          </div>
        ))}
      </div>
    </div>
  );
}
