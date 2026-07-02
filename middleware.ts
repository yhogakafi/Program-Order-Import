import { NextRequest, NextResponse } from 'next/server';

// Proteksi sederhana: aplikasi ini sengaja tanpa sistem login (sesuai PRD),
// tapi karena berjalan di internet publik, kita kunci dengan basic auth
// supaya tidak sembarang orang bisa buka. Username & password diset lewat
// environment variable BASIC_AUTH_USER dan BASIC_AUTH_PASS.
export function middleware(request: NextRequest) {
  const user = process.env.BASIC_AUTH_USER;
  const pass = process.env.BASIC_AUTH_PASS;

  // Kalau env var belum diset, middleware dilewati (memudahkan development lokal).
  if (!user || !pass) {
    return NextResponse.next();
  }

  const authHeader = request.headers.get('authorization');

  if (authHeader) {
    const encoded = authHeader.split(' ')[1] || '';
    // Middleware berjalan di Edge Runtime, jadi pakai atob() (Web API),
    // bukan Buffer (API Node.js) yang tidak tersedia di Edge Runtime.
    const decoded = atob(encoded);
    const [reqUser, reqPass] = decoded.split(':');

    if (reqUser === user && reqPass === pass) {
      return NextResponse.next();
    }
  }

  return new NextResponse('Akses ditolak. Masukkan username & password.', {
    status: 401,
    headers: {
      'WWW-Authenticate': 'Basic realm="Order Supplier China"',
    },
  });
}

export const config = {
  matcher: ['/((?!_next/static|_next/image|favicon.ico).*)'],
};
