export interface TemplatePertanyaan {
  id: string;
  kategori: 'harga' | 'stok' | 'qc' | 'pengiriman';
  idn: string;
  eng: string;
  cmn: string; // Mandarin (Simplified Chinese)
}

// Template siap pakai, tidak perlu panggil API translate (gratis & instan).
// Developer bisa menambah/mengedit daftar ini sesuai kebutuhan.
export const TEMPLATE_PERTANYAAN: TemplatePertanyaan[] = [
  {
    id: 'nego-1',
    kategori: 'harga',
    idn: 'Apakah harga ini bisa lebih murah jika saya order dalam jumlah besar?',
    eng: 'Can the price be lower if I order in a large quantity?',
    cmn: '如果我大量订购，价格可以更便宜吗？',
  },
  {
    id: 'nego-2',
    kategori: 'harga',
    idn: 'Mohon kirimkan daftar harga terbaru untuk produk ini.',
    eng: 'Please send the latest price list for this product.',
    cmn: '请发送此产品的最新价格表。',
  },
  {
    id: 'stok-1',
    kategori: 'stok',
    idn: 'Apakah stok warna dan ukuran ini masih tersedia?',
    eng: 'Is this color and size still in stock?',
    cmn: '这个颜色和尺码还有库存吗？',
  },
  {
    id: 'stok-2',
    kategori: 'stok',
    idn: 'Berapa lama waktu produksi jika stok habis?',
    eng: 'How long is the production time if it is out of stock?',
    cmn: '如果缺货，生产需要多长时间？',
  },
  {
    id: 'qc-1',
    kategori: 'qc',
    idn: 'Mohon kirimkan foto QC sebelum barang dikirim.',
    eng: 'Please send QC photos before shipping.',
    cmn: '发货前请发送质检照片。',
  },
  {
    id: 'qc-2',
    kategori: 'qc',
    idn: 'Apakah bahan produk ini sudah sesuai dengan sampel sebelumnya?',
    eng: 'Is the material of this product the same as the previous sample?',
    cmn: '这个产品的材料和之前的样品一样吗？',
  },
  {
    id: 'kirim-1',
    kategori: 'pengiriman',
    idn: 'Kapan perkiraan barang ini siap dikirim?',
    eng: 'When is this order estimated to be ready for shipping?',
    cmn: '这批货预计什么时候可以发货？',
  },
  {
    id: 'kirim-2',
    kategori: 'pengiriman',
    idn: 'Mohon kirimkan nomor resi setelah barang dikirim.',
    eng: 'Please send the tracking number after the order is shipped.',
    cmn: '发货后请提供物流单号。',
  },
];

export const LABEL_KATEGORI: Record<TemplatePertanyaan['kategori'], string> = {
  harga: 'Negosiasi Harga',
  stok: 'Ketersediaan Stok',
  qc: 'Quality Control',
  pengiriman: 'Pengiriman',
};
