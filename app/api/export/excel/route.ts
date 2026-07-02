import ExcelJS from 'exceljs';
import { getFullOrder } from '@/lib/orderRepo';
import { hitungSubtotalVarianRmb, hitungTotalOrder } from '@/lib/calc';

export const runtime = 'nodejs';

export async function GET(request: Request) {
  const { searchParams } = new URL(request.url);
  const orderId = searchParams.get('orderId');

  if (!orderId) {
    return new Response('orderId wajib diisi', { status: 400 });
  }

  const order = await getFullOrder(orderId);
  if (!order) {
    return new Response('Order tidak ditemukan', { status: 404 });
  }

  const hasil = hitungTotalOrder(order);

  const workbook = new ExcelJS.Workbook();
  const sheet = workbook.addWorksheet('Purchase Order');

  sheet.columns = [
    { width: 18 }, // SKU
    { width: 16 }, // Color
    { width: 12 }, // Size
    { width: 14 }, // Qty
    { width: 14 }, // Price
    { width: 10 }, // Unit
    { width: 16 }, // Subtotal
  ];

  // ---- Header ----
  sheet.mergeCells('A1:G1');
  sheet.getCell('A1').value = 'PURCHASE ORDER / 采购订单';
  sheet.getCell('A1').font = { size: 16, bold: true };

  sheet.getCell('A3').value = 'Supplier / 供应商:';
  sheet.getCell('B3').value = order.supplierNama;
  sheet.getCell('A4').value = 'Phone / 电话:';
  sheet.getCell('B4').value = order.supplierTelepon;
  sheet.getCell('A5').value = 'Address / 地址:';
  sheet.getCell('B5').value = order.supplierAlamat;
  sheet.getCell('A6').value = 'Date / 日期:';
  sheet.getCell('B6').value = order.tanggalOrder;

  ['A3', 'A4', 'A5', 'A6'].forEach((c) => {
    sheet.getCell(c).font = { bold: true };
  });

  // ---- Table header ----
  const headerRowIdx = 8;
  const headers = [
    'SKU',
    'Color / 颜色',
    'Size / 尺码',
    'Qty (dozen) / 数量(打)',
    'Unit Price (RMB) / 单价',
    'Unit / 单位',
    'Subtotal (RMB) / 小计',
  ];
  const headerRow = sheet.getRow(headerRowIdx);
  headers.forEach((h, idx) => {
    const cell = headerRow.getCell(idx + 1);
    cell.value = h;
    cell.font = { bold: true, color: { argb: 'FFFFFFFF' } };
    cell.fill = {
      type: 'pattern',
      pattern: 'solid',
      fgColor: { argb: 'FF245B5B' },
    };
    cell.alignment = { vertical: 'middle', horizontal: 'center', wrapText: true };
  });

  let rowIdx = headerRowIdx + 1;
  for (const produk of order.produk) {
    for (const v of produk.varian) {
      const subtotal = hitungSubtotalVarianRmb(
        v.kuantitasLusin,
        v.harga,
        v.satuanHarga
      );
      const row = sheet.getRow(rowIdx);
      row.getCell(1).value = produk.sku;
      row.getCell(2).value = v.warna;
      row.getCell(3).value = v.ukuran;
      row.getCell(4).value = v.kuantitasLusin;
      row.getCell(5).value = v.harga;
      row.getCell(6).value = v.satuanHarga === 'lusin' ? '/dozen' : '/pcs';
      row.getCell(7).value = subtotal;
      rowIdx += 1;
    }
  }

  // ---- Footer / totals ----
  rowIdx += 1;
  sheet.getCell(`F${rowIdx}`).value = 'Import Fee/Tax / 进口税:';
  sheet.getCell(`F${rowIdx}`).font = { bold: true };
  sheet.getCell(`G${rowIdx}`).value = hasil.biayaImporRmb;
  rowIdx += 1;

  sheet.getCell(`F${rowIdx}`).value = 'Grand Total (RMB) / 总计(人民币):';
  sheet.getCell(`F${rowIdx}`).font = { bold: true };
  sheet.getCell(`G${rowIdx}`).value = hasil.grandTotalRmb;
  sheet.getCell(`G${rowIdx}`).font = { bold: true };
  rowIdx += 1;

  sheet.getCell(`F${rowIdx}`).value = 'Grand Total (IDR) / 总计(印尼盾):';
  sheet.getCell(`F${rowIdx}`).font = { bold: true };
  sheet.getCell(`G${rowIdx}`).value = hasil.grandTotalIdr;
  sheet.getCell(`G${rowIdx}`).font = { bold: true };
  rowIdx += 1;

  sheet.getCell(`F${rowIdx}`).value = 'Exchange Rate / 汇率:';
  sheet.getCell(`G${rowIdx}`).value = `1 RMB = ${order.kursRmbIdr} IDR`;

  const buffer = await workbook.xlsx.writeBuffer();

  return new Response(buffer, {
    headers: {
      'Content-Type':
        'application/vnd.openxmlformats-officedocument.spreadsheetml.sheet',
      'Content-Disposition': `attachment; filename="PO-${order.supplierNama.replace(
        /\s+/g,
        '-'
      )}-${order.tanggalOrder}.xlsx"`,
    },
  });
}
