'use client';

import Image from 'next/image';
import Link from 'next/link';
import { useCart } from '@/context/CartContext';
import { formatMoney, track } from '@/lib/utils';

export default function CartDrawer() {
  const { cart, isOpen, close, update, remove, isLoading, error } = useCart();
  const lines = cart?.lines.nodes ?? [];

  return (
    <>
      {isOpen && <div className="fixed inset-0 z-40 bg-black/40" onClick={close} />}
      <aside
        role="dialog"
        aria-modal="true"
        aria-label="Cart"
        className={`fixed right-0 top-0 z-50 flex h-full w-full max-w-md flex-col bg-white shadow-2xl transition-transform duration-300 ${
          isOpen ? 'translate-x-0' : 'translate-x-full'
        }`}
      >
        <header className="flex items-center justify-between border-b px-6 py-4">
          <h2 className="text-sm font-semibold tracking-widest">CART ({cart?.totalQuantity ?? 0})</h2>
          <button onClick={close} aria-label="Close cart" className="p-2 text-xl leading-none">×</button>
        </header>

        <div className="flex-1 overflow-y-auto px-6">
          {lines.length === 0 ? (
            <p className="py-20 text-center text-gray-500">Your cart is empty</p>
          ) : (
            lines.map((line) => {
              const { product } = line.merchandise;
              return (
                <div key={line.id} className="flex gap-4 border-b py-4">
                  {product.featuredImage && (
                    <Image src={product.featuredImage.url} alt={product.title} width={80} height={80} className="h-20 w-20 object-cover" />
                  )}
                  <div className="flex-1 text-sm">
                    <Link href={`/products/${product.handle}`} onClick={close} className="font-medium hover:underline">
                      {product.title}
                    </Link>
                    {line.merchandise.title !== 'Default Title' && <p className="text-gray-500">{line.merchandise.title}</p>}
                    <p className="mt-1">{formatMoney(line.merchandise.price)}</p>
                    <div className="mt-2 flex items-center gap-3">
                      <button disabled={isLoading} onClick={() => (line.quantity > 1 ? update(line.id, line.quantity - 1) : remove(line.id))} className="h-7 w-7 border" aria-label="Decrease quantity">−</button>
                      <span>{line.quantity}</span>
                      <button disabled={isLoading} onClick={() => update(line.id, line.quantity + 1)} className="h-7 w-7 border" aria-label="Increase quantity">+</button>
                      <button disabled={isLoading} onClick={() => remove(line.id)} className="ml-auto text-xs text-gray-400 hover:text-red-600">Remove</button>
                    </div>
                  </div>
                </div>
              );
            })
          )}
        </div>

        {cart && lines.length > 0 && (
          <footer className="border-t px-6 py-4">
            {error && <p className="mb-2 text-sm text-red-600">{error}</p>}
            <div className="mb-2 flex justify-between text-sm">
              <span>Subtotal</span>
              <span className="font-semibold">{formatMoney(cart.cost.subtotalAmount)}</span>
            </div>
            <p className="mb-3 text-center text-xs text-gray-500">Taxes and shipping calculated at checkout</p>
            <a
              href={cart.checkoutUrl}
              onClick={() =>
                track('InitiateCheckout', {
                  value: Number(cart.cost.totalAmount.amount),
                  currency: cart.cost.totalAmount.currencyCode,
                  num_items: cart.totalQuantity,
                })
              }
              className="block w-full bg-black py-4 text-center text-sm font-semibold tracking-widest text-white hover:bg-gray-800"
            >
              CHECKOUT
            </a>
          </footer>
        )}
      </aside>
    </>
  );
}
