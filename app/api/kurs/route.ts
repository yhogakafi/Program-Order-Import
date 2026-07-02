import { NextResponse } from 'next/server';

// Sumber kurs gratis tanpa API key. Ini hanya SARAN - user tetap
// menginput kurs final secara manual sesuai kesepakatan/kondisi nyata,
// sesuai spesifikasi PRD.
export async function GET() {
  try {
    const res = await fetch('https://open.er-api.com/v6/latest/CNY', {
      next: { revalidate: 3600 }, // cache 1 jam
    });
    if (!res.ok) throw new Error('Gagal mengambil kurs');
    const data = await res.json();
    const kurs = data?.rates?.IDR;

    if (!kurs) {
      return NextResponse.json({ error: 'Kurs tidak tersedia' }, { status: 502 });
    }

    return NextResponse.json({ kurs: Math.round(kurs) });
  } catch (err) {
    console.error(err);
    return NextResponse.json(
      { error: 'Gagal mengambil saran kurs, isi manual saja' },
      { status: 502 }
    );
  }
}
