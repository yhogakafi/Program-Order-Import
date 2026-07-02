'use client';

import { v4 as uuidv4 } from 'uuid';
import type { ProdukInput, VarianInput } from '@/lib/types';
import PhotoUploadField from './PhotoUploadField';
import { hitungSubtotalVarianRmb, formatRmb } from '@/lib/calc';

interface ProductVariantInputProps {
  produk: ProdukInput;
  onChange: (produk: ProdukInput) => void;
  onRemove: () => void;
}

function varianKosong(): VarianInput {
  return {
    id: uuidv4(),
    warna: '',
    ukuran: '',
    kuantitasLusin: 0,
    harga: 0,
    satuanHarga: 'lusin',
    fotoUrl: null,
  };
}

export default function ProductVariantInput({
  produk,
  onChange,
  onRemove,
}: ProductVariantInputProps) {
  function updateVarian(id: string, patch: Partial<VarianInput>) {
    onChange({
      ...produk,
      varian: produk.varian.map((v) => (v.id === id ? { ...v, ...patch } : v)),
    });
  }

  function tambahVarian() {
    onChange({ ...produk, varian: [...produk.varian, varianKosong()] });
  }

  function hapusVarian(id: string) {
    onChange({ ...produk, varian: produk.varian.filter((v) => v.id !== id) });
  }

  return (
    <div className="mb-4 rounded-md border border-line bg-paper p-3">
      <div className="mb-3 flex items-start justify-between gap-2">
        <div className="flex-1">
          <label className="mb-1 block text-xs font-medium text-ink/70">
            SKU
          </label>
          <input
            type="text"
            value={produk.sku}
            onChange={(e) => onChange({ ...produk, sku: e.target.value })}
            placeholder="Contoh: BR-2024-001"
            className="w-full rounded-sm border border-line bg-white px-3 py-2 font-mono text-sm"
          />
        </div>
        <button
          type="button"
          onClick={onRemove}
          className="mt-5 shrink-0 text-xs text-danger underline"
        >
          Hapus produk
        </button>
      </div>

      <PhotoUploadField
        label="Foto Utama Produk"
        value={produk.fotoUtamaUrl}
        onChange={(url) => onChange({ ...produk, fotoUtamaUrl: url })}
      />

      <div className="mt-4 space-y-3">
        <div className="flex items-center justify-between">
          <span className="text-xs font-semibold uppercase tracking-wide text-ink/50">
            Varian (Warna &amp; Ukuran)
          </span>
          <span className="text-xs text-ink/50">
            {produk.varian.length} varian
          </span>
        </div>

        {produk.varian.map((v, idx) => (
          <div
            key={v.id}
            className="rounded-sm border border-line bg-white p-3"
          >
            <div className="mb-2 flex items-center justify-between">
              <span className="text-xs font-semibold text-ink/60">
                Varian #{idx + 1}
              </span>
              <button
                type="button"
                onClick={() => hapusVarian(v.id)}
                className="text-xs text-danger underline"
              >
                Hapus
              </button>
            </div>

            <div className="grid grid-cols-2 gap-2">
              <div>
                <label className="mb-1 block text-xs text-ink/70">
                  Warna
                </label>
                <input
                  type="text"
                  value={v.warna}
                  onChange={(e) =>
                    updateVarian(v.id, { warna: e.target.value })
                  }
                  className="w-full rounded-sm border border-line px-2 py-1.5 text-sm"
                />
              </div>
              <div>
                <label className="mb-1 block text-xs text-ink/70">
                  Ukuran
                </label>
                <input
                  type="text"
                  value={v.ukuran}
                  onChange={(e) =>
                    updateVarian(v.id, { ukuran: e.target.value })
                  }
                  className="w-full rounded-sm border border-line px-2 py-1.5 text-sm"
                />
              </div>
              <div>
                <label className="mb-1 block text-xs text-ink/70">
                  Kuantitas (lusin)
                </label>
                <input
                  type="number"
                  min={0}
                  step={0.5}
                  value={v.kuantitasLusin}
                  onChange={(e) =>
                    updateVarian(v.id, {
                      kuantitasLusin: parseFloat(e.target.value) || 0,
                    })
                  }
                  className="w-full rounded-sm border border-line px-2 py-1.5 text-sm"
                />
              </div>
              <div>
                <label className="mb-1 block text-xs text-ink/70">
                  Harga (RMB)
                </label>
                <div className="flex gap-1">
                  <input
                    type="number"
                    min={0}
                    step={0.1}
                    value={v.harga}
                    onChange={(e) =>
                      updateVarian(v.id, {
                        harga: parseFloat(e.target.value) || 0,
                      })
                    }
                    className="w-full rounded-sm border border-line px-2 py-1.5 text-sm"
                  />
                  <select
                    value={v.satuanHarga}
                    onChange={(e) =>
                      updateVarian(v.id, {
                        satuanHarga: e.target.value as 'pcs' | 'lusin',
                      })
                    }
                    className="rounded-sm border border-line bg-white px-1 text-xs"
                  >
                    <option value="lusin">/lusin</option>
                    <option value="pcs">/pcs</option>
                  </select>
                </div>
              </div>
            </div>

            <div className="mt-2">
              <PhotoUploadField
                label="Foto Varian (opsional)"
                value={v.fotoUrl}
                onChange={(url) => updateVarian(v.id, { fotoUrl: url })}
              />
            </div>

            <div className="mt-2 text-right text-xs font-semibold text-accent">
              Subtotal:{' '}
              {formatRmb(
                hitungSubtotalVarianRmb(
                  v.kuantitasLusin,
                  v.harga,
                  v.satuanHarga
                )
              )}
            </div>
          </div>
        ))}

        <button
          type="button"
          onClick={tambahVarian}
          className="w-full rounded-sm border border-dashed border-accent py-2 text-xs font-semibold text-accent"
        >
          + Tambah Varian
        </button>
      </div>
    </div>
  );
}
