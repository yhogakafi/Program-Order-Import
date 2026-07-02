import { NextResponse } from 'next/server';
import { sql } from '@/lib/db';
import { hitungTotalOrder } from '@/lib/calc';
import type { OrderFormData } from '@/lib/types';

// GET /api/orders?supplier=...&sku=...&dari=YYYY-MM-DD&sampai=YYYY-MM-DD
// Pencarian riwayat order berdasarkan supplier, SKU, atau rentang tanggal.
export async function GET(request: Request) {
  try {
    const { searchParams } = new URL(request.url);
    const supplier = searchParams.get('supplier') || '';
    const sku = searchParams.get('sku') || '';
    const dari = searchParams.get('dari') || null;
    const sampai = searchParams.get('sampai') || null;

    const rows = await sql`
      SELECT DISTINCT o.id, o.supplier_nama, o.tanggal_order, o.total_sku,
             o.total_varian, o.total_kuantitas_lusin, o.grand_total_rmb,
             o.grand_total_idr
      FROM orders o
      ${sku ? sql`INNER JOIN order_items oi ON oi.order_id = o.id` : sql``}
      WHERE
        (${supplier}::text = '' OR o.supplier_nama ILIKE ${'%' + supplier + '%'})
        AND (${sku}::text = '' OR oi.sku ILIKE ${'%' + sku + '%'})
        AND (${dari}::date IS NULL OR o.tanggal_order >= ${dari}::date)
        AND (${sampai}::date IS NULL OR o.tanggal_order <= ${sampai}::date)
      ORDER BY o.tanggal_order DESC, o.created_at DESC
      LIMIT 100
    `;

    const orders = rows.map((r) => ({
      id: r.id,
      supplierNama: r.supplier_nama,
      tanggalOrder: r.tanggal_order,
      totalSku: r.total_sku,
      totalVarian: r.total_varian,
      totalKuantitasLusin: Number(r.total_kuantitas_lusin),
      grandTotalRmb: Number(r.grand_total_rmb),
      grandTotalIdr: Number(r.grand_total_idr),
    }));

    return NextResponse.json({ orders });
  } catch (err) {
    console.error(err);
    return NextResponse.json({ error: 'Gagal mencari order' }, { status: 500 });
  }
}

// POST /api/orders - simpan order baru beserta produk & varian
export async function POST(request: Request) {
  try {
    const form: OrderFormData = await request.json();

    if (!form.supplierNama || form.produk.length === 0) {
      return NextResponse.json(
        { error: 'Data supplier dan produk wajib diisi' },
        { status: 400 }
      );
    }

    const hasil = hitungTotalOrder(form);

    // Upsert supplier: kalau nama sudah ada, pakai id lama (update kontak);
    // kalau belum ada, buat baru. Ini yang menyalakan fitur auto-fill
    // master data di order berikutnya.
    let supplierId = form.supplierId;
    if (supplierId) {
      await sql`
        UPDATE suppliers
        SET telepon = ${form.supplierTelepon}, alamat = ${form.supplierAlamat}
        WHERE id = ${supplierId}
      `;
    } else {
      const existing = await sql`
        SELECT id FROM suppliers WHERE nama = ${form.supplierNama} LIMIT 1
      `;
      if (existing.length > 0) {
        supplierId = existing[0].id;
        await sql`
          UPDATE suppliers
          SET telepon = ${form.supplierTelepon}, alamat = ${form.supplierAlamat}
          WHERE id = ${supplierId}
        `;
      } else {
        const inserted = await sql`
          INSERT INTO suppliers (nama, telepon, alamat)
          VALUES (${form.supplierNama}, ${form.supplierTelepon}, ${form.supplierAlamat})
          RETURNING id
        `;
        supplierId = inserted[0].id;
      }
    }

    const orderRow = await sql`
      INSERT INTO orders (
        supplier_id, supplier_nama, supplier_telepon, supplier_alamat,
        tanggal_order, kurs_rmb_idr, persen_pajak, total_sku, total_varian,
        total_kuantitas_lusin, grand_total_rmb, grand_total_idr, catatan
      ) VALUES (
        ${supplierId}, ${form.supplierNama}, ${form.supplierTelepon}, ${form.supplierAlamat},
        ${form.tanggalOrder}, ${form.kursRmbIdr}, ${form.persenPajak}, ${hasil.totalSku},
        ${hasil.totalVarian}, ${hasil.totalKuantitasLusin}, ${hasil.grandTotalRmb},
        ${hasil.grandTotalIdr}, ${form.catatan || null}
      )
      RETURNING id
    `;
    const orderId = orderRow[0].id;

    let urutan = 0;
    for (const produk of form.produk) {
      const itemRow = await sql`
        INSERT INTO order_items (order_id, sku, foto_utama_url, urutan)
        VALUES (${orderId}, ${produk.sku}, ${produk.fotoUtamaUrl}, ${urutan})
        RETURNING id
      `;
      const itemId = itemRow[0].id;
      urutan += 1;

      for (const v of produk.varian) {
        await sql`
          INSERT INTO order_item_variants (
            order_item_id, warna, ukuran, kuantitas_lusin, harga, satuan_harga, foto_url
          ) VALUES (
            ${itemId}, ${v.warna}, ${v.ukuran}, ${v.kuantitasLusin}, ${v.harga},
            ${v.satuanHarga}, ${v.fotoUrl}
          )
        `;
      }
    }

    return NextResponse.json({ id: orderId });
  } catch (err) {
    console.error(err);
    return NextResponse.json({ error: 'Gagal menyimpan order' }, { status: 500 });
  }
}
