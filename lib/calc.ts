import type { OrderFormData } from './types';

/**
 * Menghitung subtotal RMB satu varian.
 * Kuantitas selalu diinput dalam satuan lusin (sesuai PRD),
 * tapi harga bisa per pcs atau per lusin, jadi perlu dikonversi dulu.
 */
export function hitungSubtotalVarianRmb(
  kuantitasLusin: number,
  harga: number,
  satuanHarga: 'pcs' | 'lusin'
): number {
  if (satuanHarga === 'lusin') {
    return kuantitasLusin * harga;
  }
  // satuan harga per pcs -> 1 lusin = 12 pcs
  const totalPcs = kuantitasLusin * 12;
  return totalPcs * harga;
}

export interface HasilKalkulasiOrder {
  totalSku: number;
  totalVarian: number;
  totalKuantitasLusin: number;
  grandTotalRmb: number;
  grandTotalIdr: number;
  biayaImporRmb: number;
}

export function hitungTotalOrder(form: OrderFormData): HasilKalkulasiOrder {
  let totalVarian = 0;
  let totalKuantitasLusin = 0;
  let subtotalRmb = 0;

  for (const produk of form.produk) {
    for (const v of produk.varian) {
      totalVarian += 1;
      totalKuantitasLusin += Number(v.kuantitasLusin) || 0;
      subtotalRmb += hitungSubtotalVarianRmb(
        Number(v.kuantitasLusin) || 0,
        Number(v.harga) || 0,
        v.satuanHarga
      );
    }
  }

  const biayaImporRmb = subtotalRmb * ((Number(form.persenPajak) || 0) / 100);
  const grandTotalRmb = subtotalRmb + biayaImporRmb;
  const grandTotalIdr = grandTotalRmb * (Number(form.kursRmbIdr) || 0);

  return {
    totalSku: form.produk.length,
    totalVarian,
    totalKuantitasLusin,
    grandTotalRmb: round2(grandTotalRmb),
    grandTotalIdr: round2(grandTotalIdr),
    biayaImporRmb: round2(biayaImporRmb),
  };
}

function round2(n: number): number {
  return Math.round(n * 100) / 100;
}

export function formatRupiah(n: number): string {
  return new Intl.NumberFormat('id-ID', {
    style: 'currency',
    currency: 'IDR',
    maximumFractionDigits: 0,
  }).format(n);
}

export function formatRmb(n: number): string {
  return `¥${new Intl.NumberFormat('id-ID', {
    maximumFractionDigits: 2,
  }).format(n)}`;
}
