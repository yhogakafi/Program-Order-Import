import { NextResponse } from 'next/server';
import { sql } from '@/lib/db';

export async function GET() {
  try {
    const rows = await sql`
      SELECT id, nama, telepon, alamat
      FROM suppliers
      ORDER BY nama ASC
    `;
    return NextResponse.json({ suppliers: rows });
  } catch (err) {
    console.error(err);
    return NextResponse.json(
      { error: 'Gagal mengambil daftar supplier' },
      { status: 500 }
    );
  }
}
