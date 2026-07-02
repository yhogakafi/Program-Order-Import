'use client';

import { useEffect, useState, useCallback } from 'react';
import { useSearchParams } from 'next/navigation';
import { v4 as uuidv4 } from 'uuid';
import type { OrderFormData, ProdukInput, Supplier } from '@/lib/types';
import AccordionSection from './AccordionSection';
import ProductVariantInput from './ProductVariantInput';
import FinancialSummary from './FinancialSummary';
import TranslatorPanel from './TranslatorPanel';
import { hitungTotalOrder, formatRupiah, formatRmb } from '@/lib/calc';

function produkKosong(): ProdukInput {
  return { id: uuidv4(), sku: '', fotoUtamaUrl: null, varian: [] };
}

function formKosong(): OrderFormData {
  return {
    supplierId: null,
    supplierNama: '',
    supplierTelepon: '',
    supplierAlamat: '',
    tanggalOrder: new Date().toISOString().slice(0, 10),
    kursRmbIdr: 0,
    persenPajak: 0,
    catatan: '',
    produk: [produkKosong()],
  };
}

export default function OrderForm() {
  const searchParams = useSearchParams();
  const reorderId = searchParams.get('reorderId');

  const [form, setForm] = useState<OrderFormData>(formKosong());
  const [suppliers, setSuppliers] = useState<Supplier[]>([]);
  const [showSupplierList, setShowSupplierList] = useState(false);
  const [saving, setSaving] = useState(false);
  const [savedOrderId, setSavedOrderId] = useState<string | null>(null);
  const [errorMsg, setErrorMsg] = useState<string | null>(null);

  // Ambil daftar supplier untuk auto-fill master data
  useEffect(() => {
    fetch('/api/suppliers')
      .then((r) => r.json())
      .then((d) => setSuppliers(d.suppliers || []))
      .catch(() => {});
  }, []);

  // Fitur Re-Order: kalau ada ?reorderId=xxx, ambil data order lama sebagai draft baru
  useEffect(() => {
    if (!reorderId) return;
    fetch(`/api/orders/${reorderId}`)
      .then((r) => r.json())
      .then((d) => {
        if (d.order) {
          setForm({
            ...d.order,
            tanggalOrder: new Date().toISOString().slice(0, 10), // tanggal baru
          });
        }
      })
      .catch(() => {});
  }, [reorderId]);

  const patchForm = useCallback((patch: Partial<OrderFormData>) => {
    setForm((f) => ({ ...f, ...patch }));
  }, []);

  function pilihSupplier(s: Supplier) {
    setForm((f) => ({
      ...f,
      supplierId: s.id,
      supplierNama: s.nama,
      supplierTelepon: s.telepon || '',
      supplierAlamat: s.alamat || '',
    }));
    setShowSupplierList(false);
  }

  function updateProduk(id: string, produk: ProdukInput) {
    setForm((f) => ({
      ...f,
      produk: f.produk.map((p) => (p.id === id ? produk : p)),
    }));
  }

  function tambahProduk() {
    setForm((f) => ({ ...f, produk: [...f.produk, produkKosong()] }));
  }

  function hapusProduk(id: string) {
    setForm((f) => ({ ...f, produk: f.produk.filter((p) => p.id !== id) }));
  }

  const hasil = hitungTotalOrder(form);

  const supplierFilter = suppliers.filter((s) =>
    s.nama.toLowerCase().includes(form.supplierNama.toLowerCase())
  );

  async function simpanOrder() {
    setSaving(true);
    setErrorMsg(null);
    try {
      const res = await fetch('/api/orders', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(form),
      });
      if (!res.ok) throw new Error('Gagal menyimpan order');
      const data = await res.json();
      setSavedOrderId(data.id);
    } catch (err) {
      console.error(err);
      setErrorMsg('Gagal menyimpan order. Cek koneksi lalu coba lagi.');
    } finally {
      setSaving(false);
    }
  }

  function resetForm() {
    setForm(formKosong());
    setSavedOrderId(null);
  }

  return (
    <div>
      <h1 className="font-display mb-4 text-xl font-bold text-ink">
        {reorderId ? 'Re-Order' : 'Order Baru'}
      </h1>

      <AccordionSection title="Informasi Dasar" defaultOpen>
        <div className="space-y-3">
          <div>
            <label className="mb-1 block text-xs font-medium text-ink/70">
              Tanggal Order
            </label>
            <input
              type="date"
              value={form.tanggalOrder}
              onChange={(e) => patchForm({ tanggalOrder: e.target.value })}
              className="w-full rounded-sm border border-line px-3 py-2 text-sm"
            />
          </div>

          <div className="relative">
            <label className="mb-1 block text-xs font-medium text-ink/70">
              Nama Supplier
            </label>
            <input
              type="text"
              value={form.supplierNama}
              onChange={(e) => {
                patchForm({ supplierNama: e.target.value, supplierId: null });
                setShowSupplierList(true);
              }}
              onFocus={() => setShowSupplierList(true)}
              placeholder="Ketik untuk cari supplier lama, atau isi baru"
              className="w-full rounded-sm border border-line px-3 py-2 text-sm"
            />
            {showSupplierList && form.supplierNama && supplierFilter.length > 0 && (
              <ul className="absolute z-10 mt-1 max-h-40 w-full overflow-auto rounded-sm border border-line bg-white shadow-md">
                {supplierFilter.map((s) => (
                  <li key={s.id}>
                    <button
                      type="button"
                      onClick={() => pilihSupplier(s)}
                      className="block w-full px-3 py-2 text-left text-sm hover:bg-paper"
                    >
                      {s.nama}
                    </button>
                  </li>
                ))}
              </ul>
            )}
          </div>

          <div>
            <label className="mb-1 block text-xs font-medium text-ink/70">
              No. Telepon
            </label>
            <input
              type="text"
              value={form.supplierTelepon}
              onChange={(e) => patchForm({ supplierTelepon: e.target.value })}
              className="w-full rounded-sm border border-line px-3 py-2 text-sm"
            />
          </div>

          <div>
            <label className="mb-1 block text-xs font-medium text-ink/70">
              Alamat
            </label>
            <textarea
              value={form.supplierAlamat}
              onChange={(e) => patchForm({ supplierAlamat: e.target.value })}
              rows={2}
              className="w-full rounded-sm border border-line px-3 py-2 text-sm"
            />
          </div>
        </div>
      </AccordionSection>

      <AccordionSection
        title="Detail Produk & Varian"
        subtitle="SKU, foto, warna, ukuran"
        badge={form.produk.length}
        defaultOpen
      >
        {form.produk.map((p) => (
          <ProductVariantInput
            key={p.id}
            produk={p}
            onChange={(np) => updateProduk(p.id, np)}
            onRemove={() => hapusProduk(p.id)}
          />
        ))}
        <button
          type="button"
          onClick={tambahProduk}
          className="w-full rounded-sm border border-dashed border-accent py-2.5 text-sm font-semibold text-accent"
        >
          + Tambah Produk (SKU baru)
        </button>
      </AccordionSection>

      <AccordionSection title="Kalkulasi Finansial" defaultOpen>
        <FinancialSummary form={form} onChange={patchForm} />
      </AccordionSection>

      <AccordionSection title="Translator" subtitle="Bantuan komunikasi dengan supplier">
        <TranslatorPanel />
      </AccordionSection>

      <AccordionSection title="Catatan Tambahan">
        <textarea
          value={form.catatan}
          onChange={(e) => patchForm({ catatan: e.target.value })}
          rows={3}
          placeholder="Catatan internal untuk order ini (tidak ikut tercetak di PO)"
          className="w-full rounded-sm border border-line px-3 py-2 text-sm"
        />
      </AccordionSection>

      {/* Rangkuman sebelum disimpan */}
      <div className="mt-6 rounded-md border-2 border-accent/30 bg-white p-4">
        <h2 className="font-display mb-3 text-sm font-bold text-ink">
          Rangkuman Order
        </h2>
        <dl className="space-y-1 text-sm">
          <div className="flex justify-between">
            <dt className="text-ink/60">Supplier</dt>
            <dd className="font-medium">{form.supplierNama || '—'}</dd>
          </div>
          <div className="flex justify-between">
            <dt className="text-ink/60">Total SKU / Varian</dt>
            <dd className="font-medium">
              {hasil.totalSku} SKU · {hasil.totalVarian} varian
            </dd>
          </div>
          <div className="flex justify-between">
            <dt className="text-ink/60">Grand Total</dt>
            <dd className="font-semibold text-gold">
              {formatRmb(hasil.grandTotalRmb)} ·{' '}
              {formatRupiah(hasil.grandTotalIdr)}
            </dd>
          </div>
        </dl>

        {errorMsg && <p className="mt-2 text-xs text-danger">{errorMsg}</p>}

        {!savedOrderId ? (
          <button
            type="button"
            onClick={simpanOrder}
            disabled={saving || !form.supplierNama || form.produk.length === 0}
            className="mt-4 w-full rounded-sm bg-accent py-3 text-sm font-semibold text-white disabled:opacity-50"
          >
            {saving ? 'Menyimpan…' : 'Simpan Order'}
          </button>
        ) : (
          <div className="mt-4 space-y-2">
            <p className="text-center text-xs font-medium text-accent">
              Order tersimpan ✓
            </p>
            <div className="flex gap-2">
              <a
                href={`/api/export/excel?orderId=${savedOrderId}`}
                className="flex-1 rounded-sm border border-accent py-2.5 text-center text-sm font-semibold text-accent"
              >
                Ekspor Excel
              </a>
              <a
                href={`/api/export/pdf?orderId=${savedOrderId}`}
                className="flex-1 rounded-sm border border-accent py-2.5 text-center text-sm font-semibold text-accent"
              >
                Ekspor PDF
              </a>
            </div>
            <button
              type="button"
              onClick={resetForm}
              className="w-full py-2 text-center text-xs text-ink/50 underline"
            >
              Buat order baru
            </button>
          </div>
        )}
      </div>
    </div>
  );
}
