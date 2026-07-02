export type SatuanHarga = 'pcs' | 'lusin';

export interface VarianInput {
  id: string; // id sementara di client (uuid), bukan dari database
  warna: string;
  ukuran: string;
  kuantitasLusin: number;
  harga: number;
  satuanHarga: SatuanHarga;
  fotoUrl: string | null;
}

export interface ProdukInput {
  id: string; // id sementara di client
  sku: string;
  fotoUtamaUrl: string | null;
  varian: VarianInput[];
}

export interface OrderFormData {
  supplierId: string | null;
  supplierNama: string;
  supplierTelepon: string;
  supplierAlamat: string;
  tanggalOrder: string; // format YYYY-MM-DD
  kursRmbIdr: number;
  persenPajak: number;
  catatan: string;
  produk: ProdukInput[];
}

export interface OrderSummary {
  id: string;
  supplierNama: string;
  tanggalOrder: string;
  totalSku: number;
  totalVarian: number;
  totalKuantitasLusin: number;
  grandTotalRmb: number;
  grandTotalIdr: number;
}

export interface Supplier {
  id: string;
  nama: string;
  telepon: string | null;
  alamat: string | null;
}
