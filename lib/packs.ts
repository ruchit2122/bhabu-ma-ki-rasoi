import type { Pack } from '@/types';

/** "800 gm (Pack of two)" → 800, "1 kg" → 1000. Unknown sizes give 0. */
export function grams(title: string) {
  const m = title.match(/([\d.]+)\s*(kg|gm?)\b/i);
  return m ? Number(m[1]) * (m[2].toLowerCase() === 'kg' ? 1000 : 1) : 0;
}

/** The next bigger pack that is cheaper than buying the same weight in this size. */
export function betterPack(packs: Pack[], id: string) {
  const own = packs.find((p) => p.id === id);
  const weight = own && grams(own.title);
  if (!own || !weight) return null;
  return (
    packs
      .filter((p) => p.availableForSale && grams(p.title) > weight && grams(p.title) % weight === 0)
      .map((pack) => {
        const times = grams(pack.title) / weight;
        const price = Number(pack.price.amount);
        return { pack, times, extra: price - Number(own.price.amount), saving: times * Number(own.price.amount) - price };
      })
      .filter((o) => o.saving > 0)
      .sort((a, b) => a.times - b.times)[0] ?? null
  );
}
