-- Jalankan file ini sekali di Neon SQL Editor (dashboard Neon > SQL Editor)
-- sebelum aplikasi pertama kali dipakai.

CREATE TABLE IF NOT EXISTS suppliers (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  nama VARCHAR(255) NOT NULL,
  telepon VARCHAR(50),
  alamat TEXT,
  created_at TIMESTAMPTZ DEFAULT NOW()
);

CREATE TABLE IF NOT EXISTS orders (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  supplier_id UUID REFERENCES suppliers(id),
  supplier_nama VARCHAR(255) NOT NULL,
  supplier_telepon VARCHAR(50),
  supplier_alamat TEXT,
  tanggal_order DATE NOT NULL DEFAULT CURRENT_DATE,
  kurs_rmb_idr NUMERIC(14,2) NOT NULL DEFAULT 0,
  persen_pajak NUMERIC(5,2) NOT NULL DEFAULT 0,
  total_sku INTEGER DEFAULT 0,
  total_varian INTEGER DEFAULT 0,
  total_kuantitas_lusin NUMERIC(12,2) DEFAULT 0,
  grand_total_rmb NUMERIC(14,2) DEFAULT 0,
  grand_total_idr NUMERIC(16,2) DEFAULT 0,
  catatan TEXT,
  created_at TIMESTAMPTZ DEFAULT NOW()
);

CREATE TABLE IF NOT EXISTS order_items (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  order_id UUID REFERENCES orders(id) ON DELETE CASCADE,
  sku VARCHAR(150) NOT NULL,
  foto_utama_url TEXT,
  urutan INTEGER DEFAULT 0
);

CREATE TABLE IF NOT EXISTS order_item_variants (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  order_item_id UUID REFERENCES order_items(id) ON DELETE CASCADE,
  warna VARCHAR(100),
  ukuran VARCHAR(50),
  kuantitas_lusin NUMERIC(10,2) DEFAULT 0,
  harga NUMERIC(12,2) DEFAULT 0,
  satuan_harga VARCHAR(10) DEFAULT 'lusin', -- 'pcs' atau 'lusin'
  foto_url TEXT
);

CREATE INDEX IF NOT EXISTS idx_orders_supplier_nama ON orders (supplier_nama);
CREATE INDEX IF NOT EXISTS idx_orders_tanggal ON orders (tanggal_order);
CREATE INDEX IF NOT EXISTS idx_order_items_sku ON order_items (sku);
CREATE INDEX IF NOT EXISTS idx_order_items_order_id ON order_items (order_id);
CREATE INDEX IF NOT EXISTS idx_variants_item_id ON order_item_variants (order_item_id);

-- Diperlukan untuk gen_random_uuid()
CREATE EXTENSION IF NOT EXISTS pgcrypto;
