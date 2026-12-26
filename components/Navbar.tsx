'use client';

import { useRef } from 'react';
import Image from 'next/image';
import Link from 'next/link';
import Icon from '@/components/Icon';
import { SoundButton } from '@/components/Sound';
import { useCart } from '@/context/CartContext';
import { INSTAGRAM, STORE_NAME, whatsapp } from '@/lib/site';
import logo from '@/public/brand/logo.png';
import boxPhoto from '@/public/brand/dabba.webp';
import lidPhoto from '@/public/brand/dabba-lid.webp';
import type { MenuItem } from '@/types';

// Phone menu: a brass spice box (masala dabba). The lid lifts off and the bowls are the shop's categories.
// Where each category's bowl is in the photo. A bowl without a category is only a bowl.
const BOWLS: Record<string, string> = {
  'all-products': 'left-1/2 top-[48.9%]',
  'winter-special': 'left-[50.8%] top-[18%]',
  laddus: 'left-[77.5%] top-[65%]',
  delights: 'left-[21.5%] top-[65%]',
  combos: 'left-[78.5%] top-[33.8%]',
};

// The nine-dot diamond from our boxes. In the open menu its four outer dots walk to the corners and make an X.
const INNER = [[11, 11], [7, 7], [15, 7], [7, 15], [15, 15]];
const OUTER = [[11, 3, 8, 0], [19, 11, 0, 8], [11, 19, -8, 0], [3, 11, 0, -8]];

function Dots({ open = false }: { open?: boolean }) {
  return (
    <svg viewBox="0 0 22 22" className="size-5.5 shrink-0 text-gold" fill="currentColor" aria-hidden="true">
      {INNER.map(([x, y]) => <circle key={`${x} ${y}`} cx={x} cy={y} r="1.7" />)}
      {OUTER.map(([x, y, dx, dy]) => (
        <circle key={`${x} ${y}`} cx={open ? x + dx : x} cy={open ? y + dy : y} r="1.7" className={open ? 'motion-safe:animate-walk' : ''} style={{ '--from': `${-dx}px, ${-dy}px` } as React.CSSProperties} />
      ))}
    </svg>
  );
}

const BAR = 'mx-auto grid max-w-7xl grid-cols-[1fr_auto_1fr] items-center gap-2 px-4 py-2.5';
const MENU_BUTTON = '-ml-2 flex h-10 items-center gap-2.5 px-2 text-sm font-semibold';

type Props = { menu: MenuItem[]; categories: { handle: string; title: string }[]; showAccount: boolean };

export default function Navbar({ menu, categories, showAccount }: Props) {
  const { cart, open } = useCart();
  const count = cart?.totalQuantity ?? 0;
  const panel = useRef<HTMLDialogElement>(null);

  function openMenu() {
    panel.current?.showModal();
    panel.current?.focus(); // the menu itself, otherwise Safari draws a blue box around "Close"
  }

  // The Shopify menu, without the links that already have a bowl, plus the pages every visitor looks for.
  const links = [
    ...menu.flatMap((item) => [item, ...(item.items ?? [])]),
    { title: 'Bulk orders', url: '/bulk-orders' },
    { title: 'Our story', url: '/pages/about-us' },
    { title: 'Search', url: '/search' },
    { title: 'Contact us', url: '/pages/contact' },
    ...(showAccount ? [{ title: 'Account', url: '/account' }] : []),
  ].filter((l, i, all) => all.findIndex((x) => x.url === l.url) === i && !categories.some((c) => l.url === `/collections/${c.handle}`));

  return (
    <header className="sticky top-0 z-30 border-b border-gold/30 bg-wine-deep text-ivory">
      <div className={BAR}>
        <div>
          <button type="button" onClick={openMenu} aria-haspopup="dialog" className={`${MENU_BUTTON} md:hidden`}>
            <Dots />
            Menu
          </button>

          <nav className="hidden gap-5 whitespace-nowrap text-sm font-medium md:flex lg:gap-7">
            {menu.map((item) => (
              <div key={item.title} className="group relative">
                <Link href={item.url} className="transition-colors hover:text-gold">{item.title}</Link>
                {!!item.items?.length && (
                  <div className="invisible absolute left-0 top-full min-w-48 rounded-xl bg-ivory p-3 text-wine shadow-xl group-hover:visible group-focus-within:visible">
                    {item.items.map((sub) => (
                      <Link key={sub.title} href={sub.url} className="block py-1 hover:opacity-60">{sub.title}</Link>
                    ))}
                  </div>
                )}
              </div>
            ))}
            <Link href="/bulk-orders" className="transition-colors hover:text-gold max-lg:hidden">Bulk Orders</Link>
          </nav>
        </div>

        <Link href="/" aria-label={`${STORE_NAME} home`}>
          <Image src={logo} alt={STORE_NAME} width={147} height={40} preload className="h-9 w-auto object-contain md:h-10" />
        </Link>

        <div className="-mr-2 flex items-center justify-end text-sm font-medium">
          <Link href="/search" aria-label="Search" className="hidden size-10 items-center justify-center transition-colors hover:text-gold sm:flex">
            <Icon name="search" />
          </Link>
          {showAccount && <Link href="/account" className="hidden px-2 transition-colors hover:text-gold sm:inline">Account</Link>}
          <SoundButton />
          <button type="button" onClick={open} aria-label={`Open cart, ${count} items`} className="relative flex size-10 items-center justify-center transition-colors hover:text-gold">
            <Icon name="bag" className="size-5.5" />
            <span className="absolute right-0 top-0.5 flex h-4.5 min-w-4.5 items-center justify-center rounded-full bg-marigold px-1 text-[11px] font-bold leading-none text-wine-deep">{count}</span>
          </button>
        </div>
      </div>

      <dialog
        ref={panel}
        tabIndex={-1}
        aria-label="Menu"
        data-lenis-prevent
        onClick={(e) => (e.target as Element).closest('a') && panel.current?.close()}
        className="silk fixed inset-0 m-0 size-full max-h-none max-w-none overflow-x-hidden overflow-y-auto outline-none overscroll-contain bg-wine text-ivory opacity-0 transition-[opacity,display,overlay] duration-200 transition-discrete [--glow:radial-gradient(26rem_26rem_at_50%_15rem,var(--color-rani),transparent_72%)] open:opacity-100 motion-safe:open:animate-unfold"
      >
        <div className={`${BAR} bg-wine-deep`}>
          <button type="button" onClick={() => panel.current?.close()} className={MENU_BUTTON}>
            <Dots open />
            Close
          </button>
          <Link href="/" aria-label={`${STORE_NAME} home`}>
            <Image src={logo} alt="" width={147} height={40} className="h-9 w-auto" />
          </Link>
          <div className="-mr-2 flex justify-end"><SoundButton /></div>
        </div>

        <div className="mx-auto max-w-sm px-4 pb-8 pt-5">
          <nav aria-label="Shop by category" className="relative mx-auto aspect-square w-[min(100%,50svh)] min-w-64">
            <Image src={boxPhoto} alt="" placeholder="blur" sizes="352px" className="size-full rounded-full shadow-2xl shadow-black/50" />
            <ul>
              {categories.map((c, i) => BOWLS[c.handle] && (
                <li key={c.handle} className={`absolute size-[33%] -translate-1/2 ${BOWLS[c.handle]}`}>
                  <Link href={`/collections/${c.handle}`} className="flex size-full items-end justify-center rounded-full">
                    <span style={{ '--delay': `${0.55 + i * 0.07}s` } as React.CSSProperties} className="mb-[6%] whitespace-nowrap rounded-full bg-ivory px-3 py-1.5 text-[13px] font-semibold leading-none text-wine shadow-lg motion-safe:animate-pop">
                      {c.title}
                    </span>
                  </Link>
                </li>
              ))}
            </ul>
            {/* Loaded early but after everything else, so the lid is sharp when the menu opens */}
            <Image src={lidPhoto} alt="" placeholder="blur" loading="eager" fetchPriority="low" sizes="352px" className="pointer-events-none absolute inset-0 size-full rounded-full opacity-0 shadow-2xl motion-safe:animate-lid" />
          </nav>

          <ul className="mt-7 grid grid-cols-2 border-t border-gold/30 text-[15px] font-medium">
            {links.map((l) => (
              <li key={l.url} className="border-b border-gold/30 odd:border-r odd:last:col-span-2 odd:last:border-r-0">
                <Link href={l.url} className="block px-3 py-3.5 text-center">{l.title}</Link>
              </li>
            ))}
          </ul>

          <div className="mt-6 grid grid-cols-2 gap-3 text-sm font-semibold">
            <a href={whatsapp()} target="_blank" rel="noopener noreferrer" className="btn border border-gold/50 px-3">
              <Icon name="whatsapp" /> WhatsApp
            </a>
            <a href={INSTAGRAM} target="_blank" rel="noopener noreferrer" className="btn border border-gold/50 px-3">
              <Icon name="instagram" /> Instagram
            </a>
          </div>
        </div>
      </dialog>
    </header>
  );
}
