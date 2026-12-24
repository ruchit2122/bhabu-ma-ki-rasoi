'use client';

import Link from 'next/link';
import { useCart } from '@/context/CartContext';
import type { MenuItem } from '@/types';

export default function Navbar({ menu, title }: { menu: MenuItem[]; title: string }) {
  const { cart, open } = useCart();

  return (
    <header className="sticky top-0 z-30 border-b bg-white">
      <div className="mx-auto flex max-w-7xl items-center justify-between gap-6 px-4 py-4">
        {/* Mobile menu: native <details>, no JS state needed */}
        <details className="relative md:hidden">
          <summary className="cursor-pointer list-none" aria-label="Menu">☰</summary>
          <nav className="absolute left-0 top-8 w-56 border bg-white p-4 shadow">
            {menu.map((item) => (
              <div key={item.url} className="py-1">
                <Link href={item.url}>{item.title}</Link>
                {item.items?.map((sub) => (
                  <Link key={sub.url} href={sub.url} className="block pl-3 text-sm text-gray-600">{sub.title}</Link>
                ))}
              </div>
            ))}
          </nav>
        </details>

        <nav className="hidden gap-6 text-sm md:flex">
          {menu.map((item) => (
            <div key={item.url} className="group relative">
              <Link href={item.url} className="hover:opacity-60">{item.title}</Link>
              {!!item.items?.length && (
                <div className="invisible absolute left-0 top-full min-w-48 border bg-white p-3 shadow group-hover:visible">
                  {item.items.map((sub) => (
                    <Link key={sub.url} href={sub.url} className="block py-1 hover:opacity-60">{sub.title}</Link>
                  ))}
                </div>
              )}
            </div>
          ))}
        </nav>

        <Link href="/" className="text-lg font-semibold tracking-widest">{title}</Link>

        <div className="flex items-center gap-4 text-sm">
          <Link href="/search">Search</Link>
          <Link href="/account" className="hidden sm:inline">Account</Link>
          <button onClick={open} aria-label="Open cart">Cart ({cart?.totalQuantity ?? 0})</button>
        </div>
      </div>
    </header>
  );
}
