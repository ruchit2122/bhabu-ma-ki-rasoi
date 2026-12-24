import type { Metadata } from 'next';
import Link from 'next/link';
import './globals.css';
import { CartProvider } from '@/context/CartContext';
import Navbar from '@/components/Navbar';
import CartDrawer from '@/components/CartDrawer';
import MetaPixel from '@/components/MetaPixel';
import { shopifyFetch } from '@/lib/shopify';
import { MENU_QUERY } from '@/lib/queries';
import { toLocalPath } from '@/lib/utils';
import type { MenuItem } from '@/types';

const STORE_NAME = 'Bhabu Ma ki Rasoi';

export const metadata: Metadata = {
  metadataBase: new URL(process.env.NEXT_PUBLIC_SITE_URL || 'http://localhost:3000'),
  title: { default: STORE_NAME, template: `%s | ${STORE_NAME}` },
  description: `Shop ${STORE_NAME}`,
};

// Navigation is managed in Shopify admin → Online Store → Navigation → "main-menu".
async function getMenu(): Promise<MenuItem[]> {
  try {
    const { menu } = await shopifyFetch<{ menu: { items: MenuItem[] } | null }>(MENU_QUERY, { handle: 'main-menu' });
    const local = (i: MenuItem): MenuItem => ({ title: i.title, url: toLocalPath(i.url), items: i.items?.map(local) });
    return menu?.items.map(local) ?? [];
  } catch {
    return []; // a broken menu must never take the whole site down
  }
}

export default async function RootLayout({ children }: { children: React.ReactNode }) {
  const menu = await getMenu();
  return (
    <html lang="en">
      <body className="antialiased">
        <MetaPixel />
        <CartProvider>
          <Navbar menu={menu} title={STORE_NAME} />
          <CartDrawer />
          {children}
          <footer className="mt-24 border-t px-4 py-10 text-sm text-gray-500">
            <div className="mx-auto flex max-w-7xl flex-wrap gap-6">
              <span>© {new Date().getFullYear()} {STORE_NAME}</span>
              <Link href="/policies/privacy-policy">Privacy</Link>
              <Link href="/policies/refund-policy">Refunds</Link>
              <Link href="/policies/shipping-policy">Shipping</Link>
              <Link href="/policies/terms-of-service">Terms</Link>
            </div>
          </footer>
        </CartProvider>
      </body>
    </html>
  );
}
