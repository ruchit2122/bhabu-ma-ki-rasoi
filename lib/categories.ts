import { cache } from 'react';
import { shopifyFetch } from '@/lib/shopify';
import { STOCK_QUERY } from '@/lib/queries';
import winterPhoto from '@/public/brand/cat-winter.jpg';
import laddusPhoto from '@/public/brand/cat-laddus.jpg';
import delightsPhoto from '@/public/brand/cat-delights.jpg';
import combosPhoto from '@/public/brand/cat-combos.jpg';
import allPhoto from '@/public/brand/cat-all.jpg';

// The shop's categories: windows on the home page, bowls in the phone menu, links in the footer.
// `handle` is the Shopify collection handle.
export const CATEGORIES = [
  { handle: 'winter-special', title: 'Winter Special', text: 'Seasonal favourites that keep you warm', photo: winterPhoto },
  { handle: 'laddus', title: 'Laddus', text: 'Nuts, seeds and dates, rolled by hand', photo: laddusPhoto },
  { handle: 'delights', title: 'Millet Delights', text: 'Jowar and ragi, with roasted makhana and seeds', photo: delightsPhoto },
  { handle: 'combos', title: 'Combos', text: 'Mix, match and gift', photo: combosPhoto },
  { handle: 'all-products', title: 'All Products', text: 'Browse the whole kitchen', photo: allPhoto },
];

/** Only the categories that have products right now, so no link opens an empty page. */
export const getCategories = cache(async () => {
  const { collections } = await shopifyFetch<{
    collections: { nodes: { handle: string; products: { nodes: { id: string }[] } }[] };
  }>(STOCK_QUERY);
  const stocked = new Set(collections.nodes.filter((c) => c.products.nodes.length).map((c) => c.handle));
  return CATEGORIES.filter((c) => stocked.has(c.handle));
});
