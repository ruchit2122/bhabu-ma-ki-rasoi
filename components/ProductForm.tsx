'use client';

import { useEffect, useRef, useState, useSyncExternalStore } from 'react';
import { createPortal } from 'react-dom';
import Image, { type StaticImageData } from 'next/image';
import Link from 'next/link';
import DeliveryDoodle from '@/components/DeliveryDoodle';
import Icon from '@/components/Icon';
import { useCart } from '@/context/CartContext';
import { createCart } from '@/lib/cart';
import { betterPack, grams } from '@/lib/packs';
import { formatMoney, numericId, track } from '@/lib/utils';
import type { Product, ShopCard, Variant } from '@/types';

// The Shipping page in Shopify promises delivery within 7 days: change both together.
const DELIVERY_DAYS = 7;
const MAX_QUANTITY = 10;
const never = () => () => {};
const deliveryDate = () =>
  new Intl.DateTimeFormat('en-IN', { weekday: 'long', day: 'numeric', month: 'long', timeZone: 'Asia/Kolkata' }).format(Date.now() + DELIVERY_DAYS * 86_400_000);

// Same curved corners and double line as the buttons (`label` in globals.css).
const CARD = 'label [--line:4px] flex h-full w-full cursor-pointer flex-col justify-start border border-gold p-3 pb-5 text-left transition-colors hover:border-rani sm:p-3.5 sm:pb-6';

/** One size as a card: photo, name, price, old price. Used on the page and in the popup. */
function Pack({ title, photo, badge, pack }: { title: string; photo?: StaticImageData | string; badge?: string; pack?: Variant }) {
  const [size, note] = title.split(/ \(|\)/); // "800 gm (Pack of two)"
  const price = Number(pack?.price.amount ?? 0);
  const old = Number(pack?.compareAtPrice?.amount ?? 0);
  return (
    <>
      {badge && (
        <span className="absolute inset-x-0 -top-3 z-10 flex justify-center">
          <span className="label rounded-lg bg-rani px-4 py-1 text-xs font-semibold uppercase tracking-wide text-ivory before:hidden">{badge}</span>
        </span>
      )}
      {photo && (
        <span className="label block aspect-4/3 w-full shrink-0 overflow-hidden before:hidden">
          <Image src={photo} alt="" fill sizes="(min-width: 640px) 280px, 45vw" className="object-cover object-[50%_65%]" />
        </span>
      )}
      <span className="mt-2.5 block px-1 leading-snug">
        <span className="block text-xs uppercase tracking-wide text-wine/80">{note ?? (grams(size) ? 'One box' : '')}</span>
        <b className="block text-lg font-semibold uppercase underline decoration-2 underline-offset-4 sm:text-xl">{size}</b>
        {pack && <b className="mt-1.5 block text-xl font-semibold text-rani sm:text-2xl">{pack.availableForSale ? formatMoney(pack.price) : 'Sold out'}</b>}
        {pack && old > price && (
          <span className="block text-sm">
            <s className="text-wine/75">{formatMoney(pack.compareAtPrice!)}</s> <b className="whitespace-nowrap font-semibold text-rani">{Math.round((1 - price / old) * 100)}% OFF</b>
          </span>
        )}
      </span>
    </>
  );
}

/** Sizes, price and buttons. `partner` is the other product offered under "Try both". */
export default function ProductForm({ product, partner, photo = product.gallery.nodes[0]?.url }: { product: Product; partner?: ShopCard; photo?: StaticImageData | string }) {
  const { add, isLoading, isOpen, error } = useCart();
  const variants = product.variants.nodes;
  const initial = variants.find((v) => v.availableForSale) ?? variants[0];
  const [selected, setSelected] = useState<Record<string, string>>(() =>
    Object.fromEntries(initial?.selectedOptions.map((o) => [o.name, o.value]) ?? []),
  );
  const [picked, setPicked] = useState(false); // the visitor chose a size, so "Add to cart" need not ask
  const [quantity, setQuantity] = useState(1);
  const [buying, setBuying] = useState(false);
  const [failed, setFailed] = useState(false);
  const [bar, setBar] = useState<Element | null>(null);
  const buttons = useRef<HTMLDivElement>(null);
  const sheet = useRef<HTMLDialogElement>(null);
  const arrives = useSyncExternalStore(never, deliveryDate, () => ''); // the visitor's day, not the day the page was built

  const matches = (opts: Record<string, string>) =>
    variants.find((v) => v.selectedOptions.every((o) => opts[o.name] === o.value));
  const variant = matches(selected);
  const choose = (v: Variant) => setSelected(Object.fromEntries(v.selectedOptions.map((o) => [o.name, o.value])));

  // The size question closes when the cart opens. If adding fails it stays open and shows the error.
  useEffect(() => {
    if (isOpen) sheet.current?.close();
  }, [isOpen]);

  useEffect(() => {
    track('ViewContent', {
      content_ids: [numericId(product.id)],
      content_type: 'product_group',
      value: Number(product.priceRange.minVariantPrice.amount),
      currency: product.priceRange.minVariantPrice.currencyCode,
    });
  }, [product]);

  // Back from the checkout: some browsers show the page exactly as it was left, so "Buy now" must work again.
  useEffect(() => {
    const back = () => setBuying(false);
    addEventListener('pageshow', back);
    return () => removeEventListener('pageshow', back);
  }, []);

  // While the buttons are off the screen, a buy bar waits at the bottom (#buy-bar in the page).
  useEffect(() => {
    if (!buttons.current) return;
    const seen = new IntersectionObserver(([e]) => setBar(e.isIntersecting ? null : document.getElementById('buy-bar')));
    seen.observe(buttons.current);
    return () => seen.disconnect();
  }, []);

  const pieces = (id: string) => Array<string>(quantity).fill(id); // the cart counts the same id as one more piece

  function addToCart() {
    if (!variant) return;
    if (variants.length > 1 && !picked) sheet.current?.showModal();
    else add(...pieces(variant.id));
  }

  async function buyNow() {
    if (!variant) return;
    setBuying(true);
    setFailed(false);
    try {
      const cart = await createCart(...pieces(variant.id)); // separate cart with only this product, main cart untouched
      track('InitiateCheckout', {
        content_ids: [numericId(variant.id)],
        content_type: 'product',
        value: Number(cart.cost.totalAmount.amount),
        currency: cart.cost.totalAmount.currencyCode,
        num_items: quantity,
      });
      window.location.assign(cart.checkoutUrl);
    } catch {
      setBuying(false);
      setFailed(true);
    }
  }

  const canBuy = !!variant?.availableForSale;
  const money = (n: number) => formatMoney({ amount: String(n), currencyCode: product.priceRange.minVariantPrice.currencyCode });
  const saving = variant?.compareAtPrice ? Number(variant.compareAtPrice.amount) - Number(variant.price.amount) : 0;
  const percent = variant?.compareAtPrice ? Math.round((saving / Number(variant.compareAtPrice.amount)) * 100) : 0;
  const partnerPack = partner?.variants.nodes.find((v) => v.availableForSale);
  const bigPack = variants.map((v) => betterPack(variants, v.id)).find(Boolean);
  const badge = (v?: Variant) => (v && v.id === bigPack?.pack.id ? 'Best value' : undefined);
  const total = variant ? money(quantity * Number(variant.price.amount)) : '';
  const addLabel = !canBuy ? 'Sold out' : isLoading ? 'Adding…' : 'Add to cart';

  const stepper = (
    <div role="group" aria-label="Quantity" className="btn gap-0 border border-wine p-0 text-lg">
      <button onClick={() => setQuantity(quantity - 1)} disabled={quantity === 1} aria-label="One less" className="relative h-14 w-11 transition-colors hover:text-rani disabled:opacity-40">−</button>
      <span aria-live="polite" className="w-7 text-center text-base">{quantity}</span>
      <button onClick={() => setQuantity(quantity + 1)} disabled={quantity === MAX_QUANTITY} aria-label="One more" className="relative h-14 w-11 transition-colors hover:text-rani disabled:opacity-40">+</button>
    </div>
  );

  // Computers: sizes, offers, "Try both", buttons, delivery. Phones: buttons and delivery come right after the sizes.
  return (
    <div className="flex flex-col">
      {variant ? (
        <div aria-live="polite">
          <p className="flex flex-wrap items-center gap-x-3 gap-y-1">
            <span className="text-3xl font-semibold text-rani">{formatMoney(variant.price)}</span>
            {saving > 0 && <s className="text-wine/75">{formatMoney(variant.compareAtPrice!)}</s>}
            {saving > 0 && <span className="rounded-full bg-rani px-3 py-1 text-xs font-semibold text-ivory">You save {money(saving)} ({percent}%)</span>}
          </p>
        </div>
      ) : (
        <p className="text-2xl font-semibold text-rani">Unavailable</p>
      )}

      {product.options
        .filter((opt) => opt.optionValues.length > 1)
        .map((opt) => {
          // Shopify names one of these options "800 gm" by mistake, so a name that is itself a size reads as "Size".
          const label = grams(opt.name) ? 'Size' : opt.name;
          return (
            <fieldset key={opt.name} className="mt-6">
              <legend className="mb-5 text-sm font-semibold">Choose your {label.toLowerCase()}</legend>
              <div className="grid grid-cols-2 gap-3 sm:gap-4">
                {opt.optionValues.map(({ name: value }) => {
                  const v = matches({ ...selected, [opt.name]: value });
                  return (
                    <label
                      key={value}
                      className={`${CARD} group has-checked:border-rani has-checked:bg-cream has-checked:text-wine has-focus-visible:outline-2 has-focus-visible:outline-offset-4 has-focus-visible:outline-rani ${v?.availableForSale ? '' : 'opacity-60'}`}
                    >
                      <input type="radio" name={opt.name} checked={selected[opt.name] === value} onChange={() => { setSelected({ ...selected, [opt.name]: value }); setPicked(true); }} className="sr-only" />
                      <span aria-hidden="true" className="absolute bottom-12 right-4 flex size-6 items-center justify-center rounded-full bg-rani text-ivory opacity-0 transition-opacity group-has-checked:opacity-100">
                        <Icon name="check" className="size-3.5" />
                      </span>
                      <Pack title={value} photo={photo} pack={v} badge={badge(v)} />
                    </label>
                  );
                })}
              </div>
            </fieldset>
          );
        })}

      {/* Only offers that are really in Shopify. Prices and savings are worked out from the sizes. */}
      {canBuy && (
        <section aria-labelledby="offers" className="mt-7 max-md:order-1">
          <h2 id="offers" className="text-lg">Offers for you</h2>
          <div className="relative mt-3">
            {/* The dots walk around the box without stopping. */}
            <svg aria-hidden="true" className="pointer-events-none absolute inset-0 size-full overflow-visible text-rani">
              <rect width="100%" height="100%" rx="16" fill="none" stroke="currentColor" strokeWidth="2.5" strokeLinecap="round" strokeDasharray="0 8" className="motion-safe:animate-dots" />
            </svg>
            <ul className="divide-y divide-gold/60 px-4 text-sm">
              {bigPack && (
                <li className="flex items-center gap-3 py-3">
                  <Icon name="tag" className="size-5 text-rani" />
                  <p className="min-w-0 flex-1 leading-snug">
                    <b className="font-semibold">Save {money(bigPack.saving)} more on {bigPack.pack.title.split(' (')[0]}</b>
                    <span className="block text-xs text-wine/80">Cheaper than {bigPack.times} single boxes</span>
                  </p>
                  {bigPack.pack.id === variant.id ? (
                    <span className="flex items-center gap-1 py-2 text-xs font-semibold text-rani"><Icon name="check" className="size-4" /> Chosen</span>
                  ) : (
                    <button onClick={() => { choose(variants.find((v) => v.id === bigPack.pack.id)!); setPicked(true); }} className="rounded-full bg-rani px-4 py-2 text-xs font-semibold text-ivory transition-colors hover:bg-wine">Choose</button>
                  )}
                </li>
              )}
              <li className="flex items-center gap-3 py-3">
                <Icon name="tag" className="size-5 text-rani" />
                <p className="leading-snug"><b className="font-semibold">Free delivery on every order</b><span className="block text-xs text-wine/80">Anywhere in India, no minimum</span></p>
              </li>
            </ul>
          </div>
        </section>
      )}

      {canBuy && partner && partnerPack && (
        <section aria-labelledby="try-both" className="mt-7 rounded-2xl max-md:order-1 border border-gold p-4 sm:p-5">
          <h2 id="try-both" className="text-lg">Try both tastes</h2>
          <div className="mt-3 flex items-start gap-3">
            {[{ title: product.title, photo: product.gallery.nodes[0], url: '' }, { title: partner.title, photo: partner.images.nodes[0], url: `/products/${partner.handle}` }].map((p, i) => (
              <div key={p.title} className="contents">
                {i > 0 && <span aria-hidden="true" className="self-center text-2xl text-rani">+</span>}
                <div className="min-w-0 flex-1 text-center text-sm font-medium leading-tight">
                  {p.photo && <Image src={p.photo.url} alt="" width={200} height={200} className="mb-2 aspect-5/3 w-full rounded-xl object-cover object-bottom" />}
                  {p.url ? <Link href={p.url} className="underline decoration-gold underline-offset-4 hover:text-rani">{p.title.split(' | ')[0]}</Link> : p.title.split(' | ')[0]}
                  <span className="mt-0.5 block text-xs font-normal text-wine/75">{(i ? partnerPack : variant).title.split(' (')[0]}</span>
                </div>
              </div>
            ))}
          </div>
          <button onClick={() => add(variant.id, partnerPack.id)} disabled={isLoading} className="btn mt-4 w-full bg-marigold text-wine-deep hover:bg-gold disabled:opacity-50">
            Add both · {money(Number(variant.price.amount) + Number(partnerPack.price.amount))}
          </button>
        </section>
      )}

      <div className="mt-6 md:mt-7">
        {/* Phones and tablets: quantity and "Add to cart" side by side, "Buy now" below. Computers: all in one row. */}
        <div ref={buttons} className="flex flex-wrap gap-3">
          {canBuy && stepper}
          <button onClick={addToCart} disabled={!canBuy || isLoading} className="btn flex-1 bg-rani px-3 text-base text-ivory hover:bg-wine disabled:opacity-50">
            {addLabel}{canBuy && !isLoading && quantity > 1 && ` · ${total}`}
          </button>
          {canBuy && (
            <button onClick={buyNow} disabled={buying} className="btn w-full border border-wine px-3 text-base xl:w-auto xl:flex-1 hover:bg-wine hover:text-ivory disabled:opacity-50">
              {buying ? 'Opening checkout…' : 'Buy now'}
            </button>
          )}
        </div>
        {(error || failed) && <p role="alert" className="mt-2 text-sm text-red-700">{error || 'Checkout did not open. Please try again.'}</p>}

        {canBuy && (
          <div className="mt-5">
            <p className="min-h-6 text-sm">
              {arrives && <>Order today, get it by <b className="font-semibold text-rani">{arrives}</b>. <span className="whitespace-nowrap">Free delivery.</span></>}
            </p>
            <DeliveryDoodle />
          </div>
        )}
      </div>

      {variants.length > 1 && (
        <dialog
          ref={sheet}
          aria-labelledby="sheet-title"
          onClick={(e) => e.target === e.currentTarget && sheet.current?.close()}
          className="fixed inset-x-0 bottom-0 top-auto m-0 max-h-[90dvh] w-full max-w-none translate-y-full rounded-t-3xl bg-ivory text-wine shadow-2xl transition-[translate,display,overlay] transition-discrete duration-300 backdrop:bg-wine-deep/65 open:translate-y-0 starting:open:translate-y-full motion-reduce:transition-none sm:mx-auto sm:mb-6 sm:max-w-md sm:rounded-3xl"
        >
          <div data-lenis-prevent className="px-5 pb-[max(1.25rem,env(safe-area-inset-bottom))] pt-2.5">
            <span aria-hidden="true" className="mx-auto block h-1 w-10 rounded-full bg-gold sm:invisible" />
            <div className="flex items-center justify-between">
              <h2 id="sheet-title" className="text-xl">Choose your size</h2>
              <button onClick={() => sheet.current?.close()} aria-label="Close" className="-mr-3 flex size-11 items-center justify-center transition-colors hover:text-rani"><Icon name="close" className="size-6" /></button>
            </div>
            <div className="mt-1 flex items-center gap-4">
              {product.gallery.nodes[0] && <Image src={product.gallery.nodes[0].url} alt="" width={72} height={72} className="size-18 rounded-xl object-cover" />}
              <p className="min-w-0 font-semibold leading-snug">
                {product.title.split(' | ')[0]}
                <span className="block text-sm font-normal text-wine/80">Free delivery in India</span>
              </p>
            </div>
            <ul className="mt-7 grid grid-cols-2 gap-3">
              {variants.map((v) => {
                return (
                  <li key={v.id}>
                    <button
                      onClick={() => { choose(v); add(...pieces(v.id)); }}
                      disabled={!v.availableForSale || isLoading}
                      className={`${CARD} hover:bg-cream disabled:opacity-60`}
                    >
                      <Pack title={v.title} photo={photo} pack={v} badge={badge(v)} />
                    </button>
                  </li>
                );
              })}
            </ul>
            <p role="status" className="mt-4 text-center text-sm text-wine/80">{isLoading ? 'Adding…' : quantity > 1 ? `Tap a size to add ${quantity} to your cart.` : 'Tap a size to add it to your cart.'}</p>
            {error && <p role="alert" className="mt-2 text-center text-sm text-red-700">{error}</p>}
          </div>
        </dialog>
      )}

      {bar &&
        createPortal(
          <div className="border-t border-gold bg-ivory pb-[max(0.75rem,env(safe-area-inset-bottom))] pt-3 short:pb-[max(0.375rem,env(safe-area-inset-bottom))] short:pt-1.5 shadow-[0_-8px_24px_-12px_rgb(46_5_24/0.35)]">
            {error && <p className="mb-2 px-4 text-center text-sm text-red-700">{error}</p>}
            <div className="mx-auto flex max-w-7xl items-center gap-3 px-4">
              {photo && <span className="relative size-14 shrink-0 overflow-hidden rounded-xl max-lg:hidden short:hidden"><Image src={photo} alt="" fill sizes="80px" className="scale-125 object-cover object-[50%_65%]" /></span>}
              <p className="mr-auto min-w-0 leading-tight">
                <span className="block truncate text-sm font-semibold max-md:hidden short:hidden">{product.title.split(' | ')[0]}</span>
                <span className="text-lg font-semibold text-rani">{total}</span>
                <span className="block truncate text-xs">{variant?.title.split(' (')[0]}{quantity > 1 && ` × ${quantity}`} · Free delivery</span>
              </p>
              {canBuy && <div className="max-md:hidden short:hidden">{stepper}</div>}
              <button onClick={addToCart} disabled={!canBuy || isLoading} className="btn shrink-0 bg-rani px-6 text-ivory transition-colors hover:bg-wine disabled:opacity-50 md:min-w-56 short:py-2.5">
                {addLabel}
              </button>
            </div>
          </div>,
          bar,
        )}
    </div>
  );
}
