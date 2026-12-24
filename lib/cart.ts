// Browser-side cart calls. The cart lives in Shopify; we only keep its id in localStorage.
import { shopifyFetch } from './shopify';
import { CART_ADD, CART_CREATE, CART_QUERY, CART_REMOVE, CART_UPDATE } from './queries';
import type { Cart } from '@/types';

type CartPayload = { cart: Cart | null; userErrors: { message: string }[] };

async function mutate(query: string, key: string, variables: Record<string, unknown>) {
  const data = await shopifyFetch<Record<string, CartPayload>>(query, variables, 0);
  const { cart, userErrors } = data[key];
  if (userErrors.length || !cart) throw new Error(userErrors[0]?.message || 'Cart update failed');
  return cart;
}

export async function getCart(id: string) {
  return (await shopifyFetch<{ cart: Cart | null }>(CART_QUERY, { id }, 0)).cart;
}

export const createCart = (merchandiseId: string, quantity = 1) =>
  mutate(CART_CREATE, 'cartCreate', { lines: [{ merchandiseId, quantity }] });

export const addLine = (cartId: string, merchandiseId: string, quantity = 1) =>
  mutate(CART_ADD, 'cartLinesAdd', { cartId, lines: [{ merchandiseId, quantity }] });

export const updateLine = (cartId: string, id: string, quantity: number) =>
  mutate(CART_UPDATE, 'cartLinesUpdate', { cartId, lines: [{ id, quantity }] });

export const removeLine = (cartId: string, lineId: string) =>
  mutate(CART_REMOVE, 'cartLinesRemove', { cartId, lineIds: [lineId] });
