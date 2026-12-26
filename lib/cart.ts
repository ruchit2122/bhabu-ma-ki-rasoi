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

/** The same id twice means two pieces. */
const toLines = (variantIds: string[]) =>
  [...new Set(variantIds)].map((merchandiseId) => ({ merchandiseId, quantity: variantIds.filter((id) => id === merchandiseId).length }));

export const createCart = (...variantIds: string[]) => mutate(CART_CREATE, 'cartCreate', { lines: toLines(variantIds) });

export const addLines = (cartId: string, ...variantIds: string[]) =>
  mutate(CART_ADD, 'cartLinesAdd', { cartId, lines: toLines(variantIds) });

/** With `merchandiseId` the line changes to another size. */
export const updateLine = (cartId: string, id: string, quantity: number, merchandiseId?: string) =>
  mutate(CART_UPDATE, 'cartLinesUpdate', { cartId, lines: [{ id, quantity, merchandiseId }] });

export const removeLine = (cartId: string, lineId: string) =>
  mutate(CART_REMOVE, 'cartLinesRemove', { cartId, lineIds: [lineId] });
