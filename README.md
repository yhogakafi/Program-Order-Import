# Order Supplier China

Aplikasi internal untuk mengelola order pembelian ke supplier/pabrik di China.
Dibangun dengan Next.js, siap deploy gratis ke Vercel + Neon (database) +
Vercel Blob (penyimpanan foto).

## Fitur

- Translator terintegrasi (Indonesia/Inggris/Mandarin) + template pertanyaan standar
- Form order mobile-friendly dengan accordion, auto-fill data supplier
- Upload foto dengan auto-compress ke WebP maksimal 200KB
- Kalkulasi finansial otomatis (kurs RMB→IDR, pajak/biaya impor, grand total)
- Ekspor Purchase Order ke Excel & PDF, layout dwibahasa Inggris-Mandarin
- Pencarian & riwayat order + fitur Re-Order (salin order lama ke form baru)
- Tanpa sistem login (akses langsung), dengan proteksi basic-auth sederhana

---

## 1. Setup di Komputer (Lokal)

Pastikan [Node.js](https://nodejs.org) (versi 18+) sudah terinstall.

```bash
npm install
```

Salin file environment:

```bash
cp .env.example .env.local
```

Isi `.env.local` nanti setelah bikin database Neon di langkah 3 (untuk coba di
lokal). Untuk upload foto di lokal, isi juga `BLOB_READ_WRITE_TOKEN` (lihat
langkah 4).

Jalankan:

```bash
npm run dev
```

Buka `http://localhost:3000`.

---

## 2. Push ke GitHub

```bash
git init
git add .
git commit -m "Initial commit"
```

Buat repo baru (kosong) di GitHub, lalu:

```bash
git remote add origin https://github.com/USERNAME/NAMA-REPO.git
git branch -M main
git push -u origin main
```

---

## 3. Deploy ke Vercel

1. Buka https://vercel.com/new, login pakai akun GitHub
2. Pilih **Import** repo yang baru dibuat
3. Biarkan setting default (Next.js otomatis terdeteksi), klik **Deploy**

Deployment pertama ini akan **gagal saat runtime** (bukan saat build) karena
`DATABASE_URL` dan `BLOB_READ_WRITE_TOKEN` belum diisi — lanjutkan ke langkah
4 & 5, lalu redeploy.

---

## 4. Setup Database (Neon — Gratis)

1. Login ke https://neon.com (bisa pakai akun GitHub) → **Create Project**
2. Buka **SQL Editor** di dashboard Neon, copy-paste seluruh isi file
   `schema.sql` dari project ini, lalu jalankan (Run)
3. Buka tab **Connection Details**, copy **Connection String**
4. Di dashboard Vercel: project kamu → **Settings → Environment Variables**
   → tambahkan:
   - Name: `DATABASE_URL`
   - Value: (paste connection string dari Neon)

> Cara lebih cepat: di dashboard Vercel ada **Storage → Marketplace Database
> Providers → Neon**, tinggal klik connect dan `DATABASE_URL` otomatis terisi.

---

## 5. Setup Penyimpanan Foto (Vercel Blob — Gratis)

1. Dashboard Vercel → project kamu → tab **Storage** → **Create Database** →
   pilih **Blob**
2. Beri nama, klik **Create** — `BLOB_READ_WRITE_TOKEN` otomatis ditambahkan
   ke Environment Variables project

---

## 6. Setup Font Mandarin untuk PDF (Wajib untuk export PDF)

Baca file `public/fonts/BACA-DULU.txt` — intinya: download font gratis
**Noto Sans SC** dari Google Fonts, taruh sebagai
`public/fonts/NotoSansSC-Regular.ttf`, lalu commit & push.

Tanpa langkah ini, export **Excel tetap normal** (karakter Mandarin tampil
baik), tapi export **PDF** akan menampilkan peringatan dan bagian
Mandarin-nya kosong.

---

## 7. Proteksi Akses (Basic Auth)

Karena aplikasi ini sengaja tanpa sistem login, tambahkan di Environment
Variables Vercel:

- `BASIC_AUTH_USER` — misal `admin`
- `BASIC_AUTH_PASS` — password pilihan kamu

Browser akan minta username/password saat membuka link aplikasi. Kalau dua
variable ini kosong/tidak diisi, aplikasi bisa diakses bebas tanpa proteksi.

---

## 8. Redeploy

Setelah semua Environment Variables diisi (`DATABASE_URL`,
`BLOB_READ_WRITE_TOKEN`, `BASIC_AUTH_USER`, `BASIC_AUTH_PASS`):

Dashboard Vercel → tab **Deployments** → titik tiga (⋯) pada deployment
terakhir → **Redeploy**.

Setelah selesai, aplikasi bisa diakses di `https://nama-project.vercel.app`.

---

## Struktur Project

```
app/
  page.tsx              -> Halaman form order baru
  history/page.tsx      -> Halaman riwayat & pencarian order
  api/
    orders/              -> Simpan & cari order
    orders/[id]/          -> Detail satu order (untuk Re-Order)
    suppliers/            -> Daftar supplier (auto-fill)
    upload/                -> Upload foto ke Vercel Blob
    translate/             -> Translate teks custom
    kurs/                  -> Saran kurs RMB->IDR terkini
    export/excel/           -> Generate file Excel PO
    export/pdf/              -> Generate file PDF PO
components/            -> Semua komponen UI (form, accordion, dst)
lib/                    -> Helper: koneksi database, kalkulasi, tipe data
schema.sql              -> Struktur tabel database (jalankan di Neon)
middleware.ts           -> Proteksi basic-auth
```

---

## Batas Free Tier (Aman untuk Preview & Pemakaian Ringan)

- **Vercel Hobby:** 100GB bandwidth, 1 juta function invocation/bulan
- **Neon Free:** 0.5GB storage per project, 100 CU-hours/bulan
- **Vercel Blob Free:** 1GB storage, 10GB transfer/bulan

Kalau nanti volume order sudah besar (ratusan foto beresolusi tinggi per
bulan, misalnya), baru perlu pertimbangkan upgrade ke plan berbayar.

---

## Catatan untuk Developer

- Semua foto disimpan sebagai URL di database (bukan file fisik di server),
  memakai Vercel Blob — sesuai desain awal PRD, hanya beda lokasi
  penyimpanannya (bukan direktori di hosting, karena Vercel tidak
  menyediakan filesystem permanen).
- Translate teks custom memakai MyMemory API (gratis, tanpa API key, cocok
  untuk volume rendah). Kalau butuh kualitas lebih baik, tinggal ganti
  fungsi `translate()` di `app/api/translate/route.ts` dengan Google
  Translate API atau DeepL API.
- Kurs RMB->IDR yang muncul di tombol "Isi kurs terbaru" hanyalah **saran**
  — user tetap bisa mengedit manual sebelum submit, sesuai PRD.
