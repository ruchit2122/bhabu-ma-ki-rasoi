'use client';

import { createContext, useCallback, useContext, useEffect, useState } from 'react';
import type { Cart } from '@/types';
import * as api from '@/lib/cart';
import { numericId, track } from '@/lib/utils';

const KEY = 'cart_id';

type CartContextValue = {
  cart: Cart | null;
  isOpen: boolean;
  isLoading: boolean;
  error: string | null;
  open: () => void;
  close: () => void;
  add: (...variantIds: string[]) => Promise<void>;
  update: (lineId: string, quantity: number, variantId?: string) => Promise<void>;
  remove: (lineId: string) => Promise<void>;
};

const CartContext = createContext<CartContextValue | null>(null);

export function CartProvider({ children }: { children: React.ReactNode }) {
  const [cart, setCart] = useState<Cart | null>(null);
  const [isOpen, setIsOpen] = useState(false);
  const [isLoading, setIsLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);

  // Restore the cart; drop the id only when Shopify no longer knows it (expired / already checked out),
  // never because the network failed.
  useEffect(() => {
    const id = localStorage.getItem(KEY);
    if (!id) return;
    api
      .getCart(id)
      .then((c) => (c ? setCart(c) : localStorage.removeItem(KEY)))
      .catch(() => {});
  }, []);

  const run = useCallback(async (fn: () => Promise<Cart>) => {
    setIsLoading(true);
    setError(null);
    try {
      const c = await fn();
      setCart(c);
      localStorage.setItem(KEY, c.id);
      return c;
    } catch (e) {
      // fetch throws a TypeError when the network fails
      setError(e instanceof Error && !(e instanceof TypeError) ? e.message : 'Connection problem. Please try again.');
      return null;
    } finally {
      setIsLoading(false);
    }
  }, []);

  const add = useCallback(
    async (...variantIds: string[]) => {
      const id = localStorage.getItem(KEY);
      const c = await run(() =>
        id
          ? api.addLines(id, ...variantIds).catch(async (e) => {
              if (await api.getCart(id)) throw e; // the cart is still there: never replace it
              return api.createCart(...variantIds);
            })
          : api.createCart(...variantIds),
      );
      if (!c) return;
      setIsOpen(true);
      track('AddToCart', {
        content_ids: [...new Set(variantIds.map(numericId))],
        content_type: 'product',
        value: variantIds.reduce((sum, v) => sum + Number(c.lines.nodes.find((l) => l.merchandise.id === v)?.merchandise.price.amount ?? 0), 0),
        currency: c.cost.totalAmount.currencyCode,
      });
    },
    [run],
  );

  const update = useCallback(
    async (lineId: string, quantity: number, variantId?: string) => {
      const id = localStorage.getItem(KEY);
      if (id) await run(() => api.updateLine(id, lineId, quantity, variantId));
    },
    [run],
  );

  const remove = useCallback(
    async (lineId: string) => {
      const id = localStorage.getItem(KEY);
      if (id) await run(() => api.removeLine(id, lineId));
    },
    [run],
  );

  return (
    <CartContext.Provider
      value={{ cart, isOpen, isLoading, error, open: () => setIsOpen(true), close: () => setIsOpen(false), add, update, remove }}
    >
      {children}
    </CartContext.Provider>
  );
}

export function useCart() {
  const ctx = useContext(CartContext);
  if (!ctx) throw new Error('useCart must be used inside <CartProvider>');
  return ctx;
}
