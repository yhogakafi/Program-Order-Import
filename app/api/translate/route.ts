import { NextResponse } from 'next/server';

// Pakai MyMemory Translation API - gratis, tanpa API key.
// Cocok untuk volume rendah (satu admin toko). Kalau nanti butuh
// kualitas/kapasitas lebih tinggi, bisa diganti ke Google Translate API
// atau DeepL API (berbayar, tapi lebih akurat).
async function translate(teks: string, target: string): Promise<string> {
  const url = `https://api.mymemory.translated.net/get?q=${encodeURIComponent(
    teks
  )}&langpair=id|${target}`;

  const res = await fetch(url);
  if (!res.ok) throw new Error('Translate API error');
  const data = await res.json();
  return data?.responseData?.translatedText || '';
}

export async function POST(request: Request) {
  try {
    const { teks } = await request.json();
    if (!teks || typeof teks !== 'string') {
      return NextResponse.json({ error: 'Teks kosong' }, { status: 400 });
    }

    const [eng, cmn] = await Promise.all([
      translate(teks, 'en'),
      translate(teks, 'zh-CN'),
    ]);

    return NextResponse.json({ eng, cmn });
  } catch (err) {
    console.error(err);
    return NextResponse.json(
      { error: 'Gagal menerjemahkan' },
      { status: 500 }
    );
  }
}
