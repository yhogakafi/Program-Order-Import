import { NextResponse } from 'next/server';
import { getFullOrder } from '@/lib/orderRepo';

export async function GET(
  request: Request,
  { params }: { params: { id: string } }
) {
  try {
    const order = await getFullOrder(params.id);
    if (!order) {
      return NextResponse.json({ error: 'Order tidak ditemukan' }, { status: 404 });
    }
    return NextResponse.json({ order });
  } catch (err) {
    console.error(err);
    return NextResponse.json({ error: 'Gagal mengambil order' }, { status: 500 });
  }
}
