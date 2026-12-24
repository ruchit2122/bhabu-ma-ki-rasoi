'use client';

import { useEffect, useState } from 'react';
import { useCart } from '@/context/CartContext';
import { createCart } from '@/lib/cart';
import { formatMoney, track } from '@/lib/utils';
import type { Product } from '@/types';

export default function ProductForm({ product }: { product: Product }) {
  const { add, isLoading, error } = useCart();
  const variants = product.variants.nodes;
  const initial = variants.find((v) => v.availableForSale) ?? variants[0];
  const [selected, setSelected] = useState<Record<string, string>>(() =>
    Object.fromEntries(initial?.selectedOptions.map((o) => [o.name, o.value]) ?? []),
  );
  const [buying, setBuying] = useState(false);

  const matches = (opts: Record<string, string>) =>
    variants.find((v) => v.selectedOptions.every((o) => opts[o.name] === o.value));
  const variant = matches(selected);

  useEffect(() => {
    track('ViewContent', {
      content_ids: [product.id],
      content_type: 'product',
      value: Number(product.priceRange.minVariantPrice.amount),
      currency: product.priceRange.minVariantPrice.currencyCode,
    });
  }, [product]);

  async function buyNow() {
    if (!variant) return;
    setBuying(true);
    try {
      const cart = await createCart(variant.id); // separate one-item cart, main cart untouched
      window.location.assign(cart.checkoutUrl);
    } catch {
      setBuying(false);
    }
  }

  const canBuy = !!variant?.availableForSale;

  return (
    <div className="space-y-6">
      <p className="text-xl">{variant ? formatMoney(variant.price) : 'Unavailable'}</p>

      {product.options
        .filter((opt) => opt.optionValues.length > 1)
        .map((opt) => (
          <fieldset key={opt.name}>
            <legend className="mb-2 text-sm font-medium">{opt.name}</legend>
            <div className="flex flex-wrap gap-2">
              {opt.optionValues.map(({ name: value }) => {
                const v = matches({ ...selected, [opt.name]: value });
                const active = selected[opt.name] === value;
                return (
                  <button
                    key={value}
                    type="button"
                    aria-pressed={active}
                    onClick={() => setSelected({ ...selected, [opt.name]: value })}
                    className={`border px-4 py-2 text-sm ${active ? 'border-black' : 'border-gray-300'} ${
                      v?.availableForSale ? '' : 'text-gray-400 line-through'
                    }`}
                  >
                    {value}
                  </button>
                );
              })}
            </div>
          </fieldset>
        ))}

      <div className="flex flex-col gap-3">
        <button
          onClick={() => variant && add(variant.id)}
          disabled={!canBuy || isLoading}
          className="bg-black py-4 text-sm font-semibold tracking-widest text-white disabled:opacity-40"
        >
          {canBuy ? (isLoading ? 'ADDING…' : 'ADD TO CART') : 'SOLD OUT'}
        </button>
        {canBuy && (
          <button onClick={buyNow} disabled={buying} className="border border-black py-4 text-sm font-semibold tracking-widest disabled:opacity-40">
            {buying ? 'REDIRECTING…' : 'BUY NOW'}
          </button>
        )}
        {error && <p className="text-sm text-red-600">{error}</p>}
      </div>
    </div>
  );
}
