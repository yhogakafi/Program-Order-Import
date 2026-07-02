import fs from 'fs';
import path from 'path';
import { PDFDocument, rgb, StandardFonts, PDFFont } from 'pdf-lib';
import fontkit from '@pdf-lib/fontkit';
import { getFullOrder } from '@/lib/orderRepo';
import { hitungSubtotalVarianRmb, hitungTotalOrder } from '@/lib/calc';

export const runtime = 'nodejs';

const MARGIN = 40;
const PAGE_W = 595; // A4 width in points
const PAGE_H = 842; // A4 height in points

// Mencoba memuat font Unicode (mendukung Latin + Mandarin).
// PENTING: pdf-lib punya font bawaan (StandardFonts) tapi TIDAK mendukung
// karakter Mandarin. Developer wajib menambahkan file font di
// public/fonts/NotoSansSC-Regular.ttf (lihat README.md bagian "Setup Font PDF").
function loadCjkFontBytes(): Buffer | null {
  try {
    const fontPath = path.join(
      process.cwd(),
      'public',
      'fonts',
      'NotoSansSC-Regular.ttf'
    );
    if (!fs.existsSync(fontPath)) return null;
    return fs.readFileSync(fontPath);
  } catch {
    return null;
  }
}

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

  const pdfDoc = await PDFDocument.create();
  pdfDoc.registerFontkit(fontkit);

  const cjkBytes = loadCjkFontBytes();
  let font: PDFFont;
  let fontBold: PDFFont;
  let cjkTersedia = false;

  if (cjkBytes) {
    // Satu font Unicode dipakai untuk semua teks (mendukung Latin + Mandarin).
    font = await pdfDoc.embedFont(cjkBytes, { subset: true });
    fontBold = font;
    cjkTersedia = true;
  } else {
    font = await pdfDoc.embedFont(StandardFonts.Helvetica);
    fontBold = await pdfDoc.embedFont(StandardFonts.HelveticaBold);
  }

  let page = pdfDoc.addPage([PAGE_W, PAGE_H]);
  let y = PAGE_H - MARGIN;

  function newPageIfNeeded(spaceNeeded: number) {
    if (y - spaceNeeded < MARGIN) {
      page = pdfDoc.addPage([PAGE_W, PAGE_H]);
      y = PAGE_H - MARGIN;
    }
  }

  function text(
    str: string,
    x: number,
    size: number,
    opts: { bold?: boolean; color?: [number, number, number] } = {}
  ) {
    const f = opts.bold ? fontBold : font;
    const c = opts.color ?? [0.11, 0.14, 0.13];
    page.drawText(str, {
      x,
      y,
      size,
      font: f,
      color: rgb(c[0], c[1], c[2]),
    });
  }

  // ---- Header ----
  text('PURCHASE ORDER / 采购订单', MARGIN, 18, { bold: true });
  y -= 28;

  if (!cjkTersedia) {
    text(
      '(Font Mandarin belum ditambahkan - lihat README.md)',
      MARGIN,
      8,
      { color: [0.7, 0.2, 0.2] }
    );
    y -= 16;
  }

  const infoLines: [string, string][] = [
    ['Supplier / 供应商', order.supplierNama],
    ['Phone / 电话', order.supplierTelepon || '-'],
    ['Address / 地址', order.supplierAlamat || '-'],
    ['Date / 日期', order.tanggalOrder],
  ];
  for (const [label, value] of infoLines) {
    text(`${label}: `, MARGIN, 10, { bold: true });
    text(value, MARGIN + 120, 10);
    y -= 16;
  }

  y -= 10;

  // ---- Table ----
  const colX = [MARGIN, 150, 230, 290, 370, 450, 500];
  const colHeaders = [
    'SKU',
    'Color / 颜色',
    'Size / 尺码',
    'Qty(dz) / 数量',
    'Price / 单价',
    'Unit',
    'Subtotal',
  ];

  function drawTableHeader() {
    newPageIfNeeded(30);
    page.drawRectangle({
      x: MARGIN,
      y: y - 4,
      width: PAGE_W - MARGIN * 2,
      height: 18,
      color: rgb(0.14, 0.36, 0.36),
    });
    colHeaders.forEach((h, i) => {
      page.drawText(h, {
        x: colX[i] + 2,
        y: y,
        size: 8,
        font: fontBold,
        color: rgb(1, 1, 1),
      });
    });
    y -= 22;
  }

  drawTableHeader();

  for (const produk of order.produk) {
    for (const v of produk.varian) {
      newPageIfNeeded(18);
      if (y === PAGE_H - MARGIN) drawTableHeader(); // header ulang di halaman baru

      const subtotal = hitungSubtotalVarianRmb(
        v.kuantitasLusin,
        v.harga,
        v.satuanHarga
      );
      const rowValues = [
        produk.sku,
        v.warna,
        v.ukuran,
        String(v.kuantitasLusin),
        v.harga.toFixed(2),
        v.satuanHarga === 'lusin' ? '/dozen' : '/pcs',
        subtotal.toFixed(2),
      ];
      rowValues.forEach((val, i) => {
        page.drawText(val, {
          x: colX[i] + 2,
          y,
          size: 8,
          font,
          color: rgb(0.11, 0.14, 0.13),
        });
      });
      y -= 16;
    }
  }

  // ---- Totals ----
  y -= 10;
  newPageIfNeeded(80);
  page.drawLine({
    start: { x: MARGIN, y: y + 8 },
    end: { x: PAGE_W - MARGIN, y: y + 8 },
    thickness: 0.5,
    color: rgb(0.8, 0.8, 0.8),
  });
  y -= 8;

  const totalLines: [string, string][] = [
    ['Import Fee/Tax / 进口税', `¥ ${hasil.biayaImporRmb.toFixed(2)}`],
    ['Grand Total (RMB) / 总计', `¥ ${hasil.grandTotalRmb.toFixed(2)}`],
    [
      'Grand Total (IDR) / 印尼盾总计',
      `Rp ${hasil.grandTotalIdr.toLocaleString('id-ID')}`,
    ],
    ['Exchange Rate / 汇率', `1 RMB = ${order.kursRmbIdr} IDR`],
  ];
  for (const [label, value] of totalLines) {
    text(label, 370, 9, { bold: true });
    text(value, 460, 9);
    y -= 14;
  }

  const pdfBytes = await pdfDoc.save();

  return new Response(pdfBytes, {
    headers: {
      'Content-Type': 'application/pdf',
      'Content-Disposition': `inline; filename="PO-${order.supplierNama.replace(
        /\s+/g,
        '-'
      )}-${order.tanggalOrder}.pdf"`,
    },
  });
}
