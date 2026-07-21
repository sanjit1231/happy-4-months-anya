import type { Metadata, Viewport } from 'next';
import Link from 'next/link';
import './globals.css';

export const metadata: Metadata = {
  title: 'Loveseat — swipe to discover furniture',
  description:
    'Tinder, but for furniture. Swipe through pieces from national retailers and local makers near you.',
};

export const viewport: Viewport = {
  themeColor: '#1f2430',
  width: 'device-width',
  initialScale: 1,
  maximumScale: 1,
  userScalable: false,
};

export default function RootLayout({ children }: { children: React.ReactNode }) {
  return (
    <html lang="en">
      <body>
        <div className="mx-auto flex min-h-[100dvh] w-full max-w-md flex-col">
          <header className="flex items-center justify-between px-5 py-4">
            <Link href="/" className="flex items-center gap-2 text-lg font-bold tracking-tight">
              <span aria-hidden className="text-2xl">🛋️</span>
              <span>Loveseat</span>
            </Link>
            <Link
              href="/sell"
              className="rounded-full border border-white/20 px-3 py-1.5 text-xs font-semibold text-white/80 transition hover:border-brand hover:text-white"
            >
              List your furniture
            </Link>
          </header>
          <main className="flex flex-1 flex-col">{children}</main>
        </div>
      </body>
    </html>
  );
}
