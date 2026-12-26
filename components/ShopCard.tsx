'use client';

import { useState } from 'react';
import Image from 'next/image';
import Link from 'next/link';
import { useCart } from '@/context/CartContext';
import { formatMoney } from '@/lib/utils';
import type { ShopCard as Card } from '@/types';

/** Product card with sizes and "Add to cart". `wide`: photo beside the text, for a row with only one product. */
export default function ShopCard({ product, wide, priority }: { product: Card; wide: boolean; priority?: boolean }) {
  const { add, isLoading, error } = useCart();
  const variants = product.variants.nodes;
  const [id, setId] = useState((variants.find((v) => v.availableForSale) ?? variants[0])?.id);
  const [state, setState] = useState<'idle' | 'adding' | 'done'>('idle');
  const variant = variants.find((v) => v.id === id);
  const saving = variant?.compareAtPrice ? Math.round((1 - Number(variant.price.amount) / Number(variant.compareAtPrice.amount)) * 100) : 0;
  const [name, ...details] = product.title.split(' | ');
  const photo = product.images.nodes[0];
  const url = `/products/${product.handle}`;

  async function addToCart() {
    if (!variant) return;
    setState('adding');
    await add(variant.id);
    setState('done');
  }

  return (
    <article className={`flex flex-col overflow-hidden rounded-2xl border border-gold ${wide ? 'md:flex-row' : ''}`}>
      <Link href={url} tabIndex={-1} aria-hidden="true" className={`group relative block aspect-square overflow-hidden bg-cream ${wide ? 'md:w-[44%] md:shrink-0' : ''}`}>
        {photo && (
          <Image
            src={photo.url}
            alt=""
            fill
            preload={priority}
            sizes="(min-width: 640px) 50vw, 100vw"
            className="object-cover transition-transform duration-500 group-hover:scale-105"
          />
        )}
      </Link>
      <div className={`flex grow flex-col p-4 sm:p-6 ${wide ? 'md:justify-center md:p-8 lg:p-12' : ''}`}>
        <h2 className={`text-2xl leading-tight ${wide ? 'md:text-3xl lg:text-4xl' : ''}`}>
          <Link href={url} className="transition-colors hover:text-rani">{name}</Link>
        </h2>
        {details.length > 0 && <p className="mt-1.5 text-sm text-wine/75">{details.join(' · ')}</p>}
        {wide && <p className="mt-4 line-clamp-3 leading-relaxed text-wine/80 max-md:hidden">{product.description}</p>}

        {variants.length > 1 && (
          <fieldset className="mt-5 grid grid-cols-2 gap-2">
            <legend className="sr-only">Size of {name}</legend>
            {variants.map((v) => {
              const [size, note] = v.title.split(/ \(|\)/); // "800 gm (Pack of two)"
              return (
                <label
                  key={v.id}
                  className="flex cursor-pointer flex-col justify-center rounded-xl border border-gold px-3 py-2.5 text-center text-sm font-semibold transition-colors hover:border-wine has-checked:border-wine has-checked:bg-wine has-checked:text-ivory has-focus-visible:outline-2 has-focus-visible:outline-offset-2 has-focus-visible:outline-rani has-disabled:cursor-not-allowed has-disabled:line-through has-disabled:opacity-60"
                >
                  <input
                    type="radio"
                    name={product.id}
                    checked={v.id === id}
                    disabled={!v.availableForSale}
                    onChange={() => setId(v.id)}
                    className="sr-only"
                  />
                  {size}
                  {note && <span className="text-xs font-normal">{note}</span>}
                </label>
              );
            })}
          </fieldset>
        )}

        <div className={wide ? 'mt-5' : 'mt-auto pt-5'}>
          {variant && (
            <p className="mb-4 flex flex-wrap items-center gap-x-2.5 gap-y-1" aria-live="polite">
              <span className="text-2xl font-semibold text-rani">{formatMoney(variant.price)}</span>
              {saving > 0 && variant.compareAtPrice && (
                <>
                  <s className="text-sm text-wine/75">{formatMoney(variant.compareAtPrice)}</s>
                  <span className="rounded-full bg-rani px-2.5 py-1 text-xs font-semibold text-ivory">Save {saving}%</span>
                </>
              )}
            </p>
          )}
          <button
            onClick={addToCart}
            disabled={!variant?.availableForSale || isLoading}
            className="btn w-full bg-rani text-base text-ivory hover:bg-wine disabled:opacity-60"
          >
            {!variant?.availableForSale ? 'Sold out' : state === 'adding' ? 'Adding…' : 'Add to cart'}
          </button>
          {state === 'done' && error && <p role="alert" className="mt-2 text-sm text-red-700">{error}</p>}
        </div>
      </div>
    </article>
  );
}

/** One product: one wide card. Two: side by side. More: three in a row. Phones: always one big card per row. */
export function ShopGrid({ products, priority = false }: { products: Card[]; priority?: boolean }) {
  const one = products.length === 1;
  return (
    <div className={`grid gap-5 lg:gap-8 ${one ? '' : products.length === 2 ? 'mx-auto max-w-5xl sm:grid-cols-2' : 'sm:grid-cols-2 lg:grid-cols-3'}`}>
      {products.map((p, i) => (
        <ShopCard key={p.id} product={p} wide={one} priority={priority && i === 0} />
      ))}
    </div>
  );
}
