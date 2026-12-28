'use client';

import { useEffect, useRef } from 'react';
import Image from 'next/image';
import Link from 'next/link';
import Icon from '@/components/Icon';
import { useCart } from '@/context/CartContext';
import { betterPack } from '@/lib/packs';
import { formatMoney, track } from '@/lib/utils';
import type { CartLine, ShopCard } from '@/types';

const shortName = (title: string) => title.split(' | ')[0];
const shortSize = (title: string) => title.split(' (')[0];
const ROUND = 'flex size-9 items-center justify-center rounded-full border border-gold text-lg leading-none transition-colors hover:bg-cream disabled:opacity-50';

/**
 * Three true benefits. Delivery is free on every order in Shopify (Settings → Shipping).
 * If that ever changes, change the first step here and the words "Free delivery" on the site.
 */
function Progress({ lines, tastes, money }: { lines: CartLine[]; tastes: number; money: (n: number) => string }) {
  const offers = lines.map((l) => betterPack(l.merchandise.product.variants.nodes, l.merchandise.id));
  const isBigPack = (l: CartLine) => {
    const packs = l.merchandise.product.variants.nodes;
    return packs.some((p) => betterPack(packs, p.id)?.pack.id === l.merchandise.id);
  };
  const offer = offers.find(Boolean);
  const steps = [
    { label: 'Free delivery', done: true, next: '' },
    { label: 'Big pack price', done: lines.some(isBigPack), next: offer ? `Take the ${shortSize(offer.pack.title)} pack and save ${money(offer.saving)}` : 'Take a big pack and pay less per box' },
    ...(tastes > 1 ? [{ label: 'Two tastes', done: new Set(lines.map((l) => l.merchandise.product.id)).size > 1, next: 'Add one more taste to complete your box' }] : []),
  ].sort((a, b) => Number(b.done) - Number(a.done));
  const done = steps.filter((s) => s.done).length;
  const next = steps.find((s) => !s.done);

  return (
    <div className="border-b border-gold/60 px-5 pb-4 pt-4">
      <p className="text-center text-sm" aria-live="polite">
        <b className="font-semibold text-rani">{next ? 'You have free delivery!' : 'Your box is complete!'}</b>{' '}
        {next ? `${next.next}.` : 'You got every benefit.'}
      </p>
      <div className="relative mt-4">
        <div className="absolute inset-x-[16.6%] top-3 h-1.5 -translate-y-1/2 rounded-full bg-gold/35" style={steps.length === 2 ? { left: '25%', right: '25%' } : undefined}>
          <div className="h-full rounded-full bg-linear-to-r from-rani to-marigold transition-[width] duration-700" style={{ width: `${((done - 1) / (steps.length - 1)) * 100}%` }} />
        </div>
        <ol className="relative grid auto-cols-fr grid-flow-col text-center text-xs font-medium">
          {steps.map((s) => (
            <li key={s.label} className={`flex flex-col items-center gap-1.5 ${s.done ? '' : 'text-wine/75'}`}>
              <span className={`flex size-6 items-center justify-center rounded-full border-2 transition-colors ${s.done ? 'border-rani bg-rani text-ivory' : 'border-gold bg-ivory'}`}>
                {s.done && <Icon name="check" className="size-3.5" />}
              </span>
              {s.label}
              <span className="sr-only">{s.done ? '(done)' : '(not yet)'}</span>
            </li>
          ))}
        </ol>
      </div>
    </div>
  );
}

export default function CartDrawer({ catalog }: { catalog: ShopCard[] }) {
  const { cart, isOpen, close, add, update, remove, isLoading, error } = useCart();
  const dialog = useRef<HTMLDialogElement>(null);
  const lines = cart?.lines.nodes ?? [];
  const currencyCode = cart?.cost.totalAmount.currencyCode ?? 'INR';
  const money = (n: number) => formatMoney({ amount: String(n), currencyCode });
  const saved = lines.reduce((sum, { quantity, merchandise: m }) => sum + quantity * Math.max(0, Number(m.compareAtPrice?.amount ?? 0) - Number(m.price.amount)), 0);
  const more = catalog.filter((p) => p.availableForSale && !lines.some((l) => l.merchandise.product.id === p.id)).slice(0, 2);

  // A real <dialog>: the browser keeps the keyboard inside it and closes it with Esc.
  useEffect(() => {
    if (isOpen && !dialog.current?.open) dialog.current?.showModal();
    if (!isOpen) dialog.current?.close();
  }, [isOpen]);

  return (
    <dialog
      ref={dialog}
      aria-label="Cart"
      onClose={close}
      onClick={(e) => e.target === e.currentTarget && close()}
      className="fixed inset-y-0 left-auto right-0 m-0 h-dvh max-h-none w-full max-w-md translate-x-full bg-ivory text-wine shadow-2xl transition-[translate,display,overlay] transition-discrete duration-300 backdrop:bg-wine-deep/65 open:translate-x-0 starting:open:translate-x-full motion-reduce:transition-none"
    >
      <div className="flex h-full flex-col">
        <header className="silk bg-wine text-ivory">
          <div className="flex items-center justify-between py-2.5 pl-5 pr-2">
            <h2 className="text-xl">Your cart <span className="font-normal text-gold">({cart?.totalQuantity ?? 0})</span></h2>
            <button onClick={close} aria-label="Close cart" className="flex size-11 items-center justify-center transition-colors hover:text-gold"><Icon name="close" className="size-6" /></button>
          </div>
          <div className="zari text-gold" />
        </header>

        {lines.length > 0 && <Progress lines={lines} tastes={catalog.length} money={money} />}

        <div data-lenis-prevent className="flex-1 overflow-y-auto overscroll-contain px-5 pb-5">
          {lines.length === 0 && (
            <div className="py-8 text-center">
              <p className="text-lg font-semibold">Your cart is empty</p>
              <p className="mt-1 text-sm text-wine/80">Every order has free delivery.</p>
              <Link href="/collections/all-products" onClick={close} className="btn mt-5 bg-rani text-ivory hover:bg-wine">See all products</Link>
            </div>
          )}

          <ul>
            {lines.map((line) => {
              const { product, ...variant } = line.merchandise;
              const name = shortName(product.title);
              const offer = betterPack(product.variants.nodes, variant.id);
              // One small box: offer the big pack for a little more. Enough small boxes for a big pack: same food, less money.
              const same = offer && line.quantity % offer.times === 0;
              const show = offer && (line.quantity === 1 || same);
              return (
                <li key={line.id} className="border-b border-gold/50 py-4">
                  <div className="flex gap-4">
                    {product.featuredImage && (
                      <Image src={product.featuredImage.url} alt="" width={96} height={96} className="size-24 shrink-0 rounded-xl object-cover" />
                    )}
                    <div className="min-w-0 flex-1">
                      <div className="flex items-start justify-between gap-3">
                        <Link href={`/products/${product.handle}`} onClick={close} className="font-semibold leading-snug hover:text-rani">{name}</Link>
                        <span className="text-right font-semibold leading-snug">
                          {money(Number(variant.price.amount) * line.quantity)}
                          {Number(variant.compareAtPrice?.amount ?? 0) > Number(variant.price.amount) && (
                            <s className="block text-xs font-normal text-wine/75">{money(Number(variant.compareAtPrice!.amount) * line.quantity)}</s>
                          )}
                        </span>
                      </div>
                      {variant.title !== 'Default Title' && <p className="text-sm text-wine/75">{variant.title}</p>}
                      <div className="mt-2 flex items-center gap-2.5">
                        <button disabled={isLoading} onClick={() => (line.quantity > 1 ? update(line.id, line.quantity - 1) : remove(line.id))} className={ROUND} aria-label={`One less ${name}`}>−</button>
                        <span className="min-w-4 text-center text-sm font-semibold">{line.quantity}</span>
                        <button disabled={isLoading} onClick={() => update(line.id, line.quantity + 1)} className={ROUND} aria-label={`One more ${name}`}>+</button>
                        <button disabled={isLoading} onClick={() => remove(line.id)} className="ml-auto py-2 text-xs text-wine/75 underline underline-offset-2 hover:text-rani">Remove</button>
                      </div>
                    </div>
                  </div>
                  {show && (
                    <div className="mt-3 flex items-center justify-between gap-3 rounded-xl border border-dashed border-rani px-3.5 py-2.5">
                      <p className="text-sm leading-snug">
                        <b className="font-semibold">
                          {same ? `Same amount, ${money((offer.saving * line.quantity) / offer.times)} less` : `Get ${shortSize(offer.pack.title)} for only ${money(offer.extra)} more`}
                        </b>
                        <span className="block text-xs text-wine/80">
                          {same ? `Switch to the ${shortSize(offer.pack.title)} pack` : `You save ${money(offer.saving)} on the second box`}
                        </span>
                      </p>
                      <button
                        disabled={isLoading}
                        onClick={() => update(line.id, same ? line.quantity / offer.times : 1, offer.pack.id)}
                        className="shrink-0 rounded-full bg-rani px-4 py-2.5 text-xs font-semibold text-ivory transition-colors hover:bg-wine disabled:opacity-50"
                      >
                        {same ? 'Switch' : 'Upgrade'}
                      </button>
                    </div>
                  )}
                </li>
              );
            })}
          </ul>

          {more.length > 0 && (
            <section className="pt-5">
              <h3 className="mb-3 text-base">{lines.length ? 'Goes well with your order' : 'Our bestsellers'}</h3>
              <ul className="space-y-3">
                {more.map((p) => {
                  const variant = p.variants.nodes.find((v) => v.availableForSale);
                  return variant && (
                    <li key={p.id} className="flex items-center gap-3 rounded-xl border border-gold p-2.5">
                      {p.images.nodes[0] && <Image src={p.images.nodes[0].url} alt="" width={72} height={72} className="size-18 rounded-lg object-cover" />}
                      <div className="min-w-0 flex-1 text-sm">
                        <Link href={`/products/${p.handle}`} onClick={close} className="font-semibold hover:text-rani">{shortName(p.title)}</Link>
                        {variant.title !== 'Default Title' && <p className="text-xs text-wine/75">{variant.title}</p>}
                        <p className="mt-0.5 font-semibold text-rani">
                          {formatMoney(variant.price)}
                          {Number(variant.compareAtPrice?.amount ?? 0) > Number(variant.price.amount) && <s className="ml-1.5 text-xs font-normal text-wine/75">{formatMoney(variant.compareAtPrice!)}</s>}
                        </p>
                      </div>
                      <button disabled={isLoading} onClick={() => add(variant.id)} aria-label={`Add ${shortName(p.title)}`} className="shrink-0 rounded-full border border-wine px-4 py-2.5 text-xs font-semibold transition-colors hover:bg-wine hover:text-ivory disabled:opacity-50">+ Add</button>
                    </li>
                  );
                })}
              </ul>
            </section>
          )}
        </div>

        {error && <p role="alert" className="border-t border-gold px-5 py-2.5 text-sm text-red-700">{error}</p>}
        {cart && lines.length > 0 && (
          <footer className="border-t border-gold px-5 pb-[max(1rem,env(safe-area-inset-bottom))] pt-3.5">
            <dl className="mb-3 space-y-1 text-sm *:flex *:justify-between">
              {saved > 0 && <div className="font-semibold text-rani"><dt>You save</dt><dd>{money(saved)}</dd></div>}
              <div><dt>Delivery</dt><dd className="font-semibold">Free</dd></div>
              <div className="text-lg font-semibold"><dt>Total</dt><dd>{formatMoney(cart.cost.totalAmount)}</dd></div>
            </dl>
            <a
              href={cart.checkoutUrl}
              onClick={() =>
                track('InitiateCheckout', {
                  value: Number(cart.cost.totalAmount.amount),
                  currency: cart.cost.totalAmount.currencyCode,
                  num_items: cart.totalQuantity,
                })
              }
              className="btn w-full bg-rani text-base text-ivory hover:bg-wine"
            >
              <Icon name="lock" className="size-4.5" /> Checkout · {formatMoney(cart.cost.totalAmount)}
            </a>
            <p className="mt-2 text-center text-xs text-wine/75">Secure payment by Shopify</p>
          </footer>
        )}
      </div>
    </dialog>
  );
}
