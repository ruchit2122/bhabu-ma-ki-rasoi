import type { Metadata, Viewport } from 'next';
import Image from 'next/image';
import Link from 'next/link';
import { Montserrat } from 'next/font/google';
import { ReactLenis } from 'lenis/react';
import 'lenis/dist/lenis.css';
import './globals.css';
import { CartProvider } from '@/context/CartContext';
import Navbar from '@/components/Navbar';
import CartDrawer from '@/components/CartDrawer';
import Icon from '@/components/Icon';
import MetaPixel from '@/components/MetaPixel';
import Sound from '@/components/Sound';
import { getCategories } from '@/lib/categories';
import { shopifyFetch } from '@/lib/shopify';
import { CATALOG_QUERY, MENU_QUERY } from '@/lib/queries';
import { EMAIL, FACEBOOK, FSSAI_LICENCE, INSTAGRAM, MAP, PHONE, STORE_NAME, whatsapp } from '@/lib/site';
import { toLocalPath } from '@/lib/utils';
import logo from '@/public/brand/logo.png';
import fssai from '@/public/brand/fssai.svg';
import type { MenuItem, ShopCard } from '@/types';

const montserrat = Montserrat({ subsets: ['latin'], variable: '--font-montserrat' });

// Phone browsers colour their top bar to match the header.
export const viewport: Viewport = { themeColor: '#2e0518' };

export const metadata: Metadata = {
  metadataBase: new URL(process.env.NEXT_PUBLIC_SITE_URL || 'http://localhost:3000'),
  title: { default: `Healthy Evening Snacks & Sugar-Free Mithai | ${STORE_NAME}`, template: `%s | ${STORE_NAME}` },
  description:
    'Nutritious homemade snacks and no-sugar mithai from Bhabu Maa Ki Rasoi. Handmade in small batches with 100% natural ingredients and no preservatives.',
};

// Navigation is managed in Shopify admin → Online Store → Navigation → "main-menu".
async function getMenu(): Promise<MenuItem[]> {
  try {
    const { menu, shop } = await shopifyFetch<{
      menu: { items: MenuItem[] } | null;
      shop: { primaryDomain: { host: string } };
    }>(MENU_QUERY, { handle: 'main-menu' });
    const local = (i: MenuItem): MenuItem => ({
      title: i.title.trim(),
      url: toLocalPath(i.url, shop.primaryDomain.host),
      items: i.items?.map(local),
    });
    // ponytail: there is no /blogs route yet, so blog links (and a parent left empty
    // without them) are hidden instead of leading to a 404. Add app/blogs to show them.
    const isBlog = (i: MenuItem) => i.url.startsWith('/blogs');
    return (menu?.items ?? []).map(local).flatMap((i) => {
      const items = i.items?.filter((s) => !isBlog(s));
      const emptied = !!i.items?.length && !items?.length;
      return isBlog(i) || emptied ? [] : [{ ...i, items }];
    });
  } catch {
    return []; // a broken menu must never take the whole site down
  }
}

// Footer: change links here. The "Shop" list fills itself with the categories that have products.
const HELP_LINKS = [
  { href: '/bulk-orders', label: 'Bulk orders' },
  { href: '/pages/about-us', label: 'Our story' },
  { href: '/pages/shipping', label: 'Shipping' },
  { href: '/pages/refund-cancellations', label: 'Refunds' },
  { href: '/pages/contact', label: 'Contact us' },
];
const LEGAL_LINKS = [
  { href: '/pages/privacy-policy', label: 'Privacy policy' },
  { href: '/pages/return-policy', label: 'Terms & conditions' },
];
const SOCIAL = [
  { href: whatsapp(), label: 'WhatsApp', icon: 'whatsapp' },
  { href: INSTAGRAM, label: 'Instagram', icon: 'instagram' },
  { href: FACEBOOK, label: 'Facebook', icon: 'facebook' },
] as const;

function FooterLinks({ title, links }: { title: string; links: { href: string; label: string }[] }) {
  return (
    <nav aria-label={title} className="px-4 py-7 lg:px-10">
      <h3 className="mb-3 font-semibold text-gold">{title}</h3>
      <ul>
        {links.map((l) => (
          <li key={l.href}><Link href={l.href} className="inline-block py-1.5 transition-colors hover:text-gold">{l.label}</Link></li>
        ))}
      </ul>
    </nav>
  );
}

export default async function RootLayout({ children }: { children: React.ReactNode }) {
  // Without its links the site still works, so a failed request must never take it down.
  const [menu, categories, catalog] = await Promise.all([
    getMenu(),
    getCategories().catch(() => []),
    shopifyFetch<{ products: { nodes: ShopCard[] } }>(CATALOG_QUERY).then((d) => d.products.nodes).catch(() => []),
  ]);
  return (
    // overflow-hidden: the page stays still behind the open menu
    <html lang="en" className={`${montserrat.variable} has-[dialog[open]]:overflow-hidden`}>
      <body className="font-sans antialiased">
        <MetaPixel />
        <Sound />
        {/* Smooth wheel scrolling. Phones keep their own touch scrolling. */}
        <ReactLenis root options={{ anchors: true, stopInertiaOnNavigate: true }} />
        <CartProvider>
          <Navbar
            menu={menu}
            categories={categories.map(({ handle, title }) => ({ handle, title }))}
            showAccount={!!process.env.SHOPIFY_ACCOUNT_URL}
          />
          <CartDrawer catalog={catalog} />
          {children}

          <footer className="bg-wine-deep text-sm text-ivory/85">
            <div className="zari text-gold/70" />
            <div className="mx-auto max-w-7xl">
              {/* A table: cells side by side with thin gold lines between them */}
              <div className="grid grid-cols-2 border-b border-gold/25 lg:grid-cols-[1.15fr_0.8fr_0.8fr_1.6fr] lg:divide-x lg:divide-gold/25">
                <div className="col-span-2 flex items-center justify-between gap-6 border-b border-gold/25 px-4 py-6 lg:col-span-1 lg:flex-col lg:items-start lg:justify-start lg:border-b-0 lg:py-7">
                  <Image src={logo} alt={STORE_NAME} width={176} height={48} className="h-11 w-auto" />
                  <ul className="-mx-2.5 flex">
                    {SOCIAL.map((s) => (
                      <li key={s.label}>
                        <a href={s.href} target="_blank" rel="noopener noreferrer" aria-label={s.label} className="flex size-10 items-center justify-center text-gold transition-colors hover:text-ivory">
                          <Icon name={s.icon} />
                        </a>
                      </li>
                    ))}
                  </ul>
                </div>

                <FooterLinks title="Shop" links={categories.map((c) => ({ href: `/collections/${c.handle}`, label: c.title }))} />
                <div className="border-l border-gold/25"><FooterLinks title="Help" links={HELP_LINKS} /></div>

                <dl className="col-span-2 divide-y divide-gold/25 border-t border-gold/25 px-4 *:flex *:items-center *:justify-between *:gap-4 *:py-3.5 lg:col-span-1 lg:border-t-0 lg:py-3.5 lg:pl-10">
                  <div><dt className="font-semibold text-gold">Phone</dt><dd><a href={`tel:${PHONE.replace(/ /g, '')}`} className="hover:text-gold">{PHONE}</a></dd></div>
                  <div><dt className="font-semibold text-gold">Email</dt><dd><a href={`mailto:${EMAIL}`} className="hover:text-gold">{EMAIL}</a></dd></div>
                  <div><dt className="font-semibold text-gold">Visit</dt><dd><a href={MAP} target="_blank" rel="noopener noreferrer" className="hover:text-gold">Open in Google Maps</a></dd></div>
                  <div>
                    <dt><Image src={fssai} alt="FSSAI" className="h-9 w-auto rounded-md bg-ivory px-2 py-1.5" /></dt>
                    <dd>Lic. No. {FSSAI_LICENCE}</dd>
                  </div>
                </dl>
              </div>

              <div className="flex flex-wrap justify-between gap-x-6 gap-y-2 px-4 py-5 text-xs text-ivory/70">
                <p>© {new Date().getFullYear()} {STORE_NAME}</p>
                <ul className="flex gap-5">
                  {LEGAL_LINKS.map((l) => <li key={l.href}><Link href={l.href} className="hover:text-gold">{l.label}</Link></li>)}
                </ul>
              </div>
            </div>
          </footer>
        </CartProvider>
      </body>
    </html>
  );
}
