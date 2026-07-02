import type { Metadata } from 'next';
import { Sora, Inter, IBM_Plex_Mono } from 'next/font/google';
import Link from 'next/link';
import './globals.css';

const sora = Sora({
  subsets: ['latin'],
  weight: ['600', '700'],
  variable: '--font-sora',
});

const inter = Inter({
  subsets: ['latin'],
  variable: '--font-inter',
});

const mono = IBM_Plex_Mono({
  subsets: ['latin'],
  weight: ['400', '500'],
  variable: '--font-mono',
});

export const metadata: Metadata = {
  title: 'Order Supplier China',
  description: 'Aplikasi internal manajemen order ke supplier China',
};

export default function RootLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  return (
    <html lang="id">
      <body
        className={`${sora.variable} ${inter.variable} ${mono.variable} font-body min-h-screen`}
      >
        <header className="sticky top-0 z-20 border-b border-line bg-paper/95 backdrop-blur">
          <div className="mx-auto flex max-w-3xl items-center justify-between px-4 py-3">
            <span className="font-display text-lg font-bold text-ink">
              Order<span className="text-accent">·</span>CN
            </span>
            <nav className="flex gap-4 text-sm font-medium">
              <Link href="/" className="text-ink hover:text-accent">
                Order Baru
              </Link>
              <Link href="/history" className="text-ink hover:text-accent">
                Riwayat
              </Link>
            </nav>
          </div>
        </header>
        <main className="mx-auto max-w-3xl px-4 pb-24 pt-4">{children}</main>
      </body>
    </html>
  );
}
