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
      <p className="text-2xl font-semibold text-rani">{variant ? formatMoney(variant.price) : 'Unavailable'}</p>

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
                    className={`rounded-full border px-5 py-2 text-sm transition-colors ${active ? 'border-wine bg-wine text-ivory' : 'border-gold hover:border-wine'} ${
                      v?.availableForSale ? '' : 'line-through opacity-60'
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
          className="btn bg-rani text-base text-ivory hover:bg-wine disabled:opacity-50"
        >
          {canBuy ? (isLoading ? 'Adding…' : 'Add to cart') : 'Sold out'}
        </button>
        {canBuy && (
          <button onClick={buyNow} disabled={buying} className="btn border border-wine text-base hover:bg-wine hover:text-ivory disabled:opacity-50">
            {buying ? 'Opening checkout…' : 'Buy now'}
          </button>
        )}
        {error && <p className="text-sm text-red-700">{error}</p>}
      </div>
    </div>
  );
}
