import type { Metadata } from 'next';
import Link from 'next/link';
import { Logo } from '@/components/logo';

export const metadata: Metadata = { title: 'Page not found', robots: { index: false } };

export default function NotFound() {
  return (
    <main className="relative grid min-h-dvh place-items-center p-6">
      <div className="wallpaper" aria-hidden="true">
        <div className="wallpaper-image wallpaper-day" />
        <div className="wallpaper-image wallpaper-night" />
      </div>
      <div className="glass glass-strong relative w-full max-w-md rounded-3xl p-9 text-center">
        <Logo className="mx-auto size-14" />
        <h1 className="mt-5 text-2xl font-bold">There’s nothing at this address</h1>
        <p className="mt-2 text-ink-2">The page may have moved, or the link may have a typo in it.</p>
        <Link href="/" className="button button-primary mt-6">
          Go to the desktop
        </Link>
      </div>
    </main>
  );
}
