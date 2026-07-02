import { sql } from './db';
import type { OrderFormData } from './types';

export interface FullOrder extends OrderFormData {
  id: string;
}

export async function getFullOrder(id: string): Promise<FullOrder | null> {
  const orderRows = await sql`
    SELECT * FROM orders WHERE id = ${id} LIMIT 1
  `;
  if (orderRows.length === 0) return null;
  const o = orderRows[0];

  const itemRows = await sql`
    SELECT * FROM order_items WHERE order_id = ${id} ORDER BY urutan ASC
  `;

  const produk = [];
  for (const item of itemRows) {
    const variantRows = await sql`
      SELECT * FROM order_item_variants WHERE order_item_id = ${item.id}
    `;
    produk.push({
      id: item.id,
      sku: item.sku,
      fotoUtamaUrl: item.foto_utama_url,
      varian: variantRows.map((v) => ({
        id: v.id,
        warna: v.warna,
        ukuran: v.ukuran,
        kuantitasLusin: Number(v.kuantitas_lusin),
        harga: Number(v.harga),
        satuanHarga: v.satuan_harga as 'pcs' | 'lusin',
        fotoUrl: v.foto_url,
      })),
    });
  }

  return {
    id: o.id,
    supplierId: o.supplier_id,
    supplierNama: o.supplier_nama,
    supplierTelepon: o.supplier_telepon || '',
    supplierAlamat: o.supplier_alamat || '',
    tanggalOrder: new Date(o.tanggal_order).toISOString().slice(0, 10),
    kursRmbIdr: Number(o.kurs_rmb_idr),
    persenPajak: Number(o.persen_pajak),
    catatan: o.catatan || '',
    produk,
  };
}
