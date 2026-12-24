import Image from 'next/image';
import Link from 'next/link';
import type { ProductCard as Card } from '@/types';
import { formatMoney } from '@/lib/utils';

// The ONE product tile. Every grid (home, collection, search, recommendations) uses it.
export default function ProductCard({ product, priority = false }: { product: Card; priority?: boolean }) {
  const [first, second] = product.images.nodes;
  const price = product.priceRange.minVariantPrice;
  const compare = product.compareAtPriceRange.minVariantPrice;
  const saving = Math.round((1 - Number(price.amount) / Number(compare.amount)) * 100);
  const onSale = saving > 0;
  // Shopify titles here look like "Millet Delight | Jowar Base | With Roasted Makhana":
  // the first part is the name, the rest reads better as a small line under it.
  const [name, ...details] = product.title.split(' | ');

  return (
    <Link href={`/products/${product.handle}`} className="group block">
      <div className="relative mb-3 aspect-square overflow-hidden rounded-2xl bg-cream">
        {first && (
          <Image
            src={first.url}
            alt={first.altText || product.title}
            fill
            preload={priority}
            sizes="(max-width: 768px) 50vw, 25vw"
            className={`object-cover transition duration-500 group-hover:scale-105 ${second ? 'group-hover:opacity-0' : ''}`}
          />
        )}
        {second && (
          <Image
            src={second.url}
            alt={second.altText || product.title}
            fill
            sizes="(max-width: 768px) 50vw, 25vw"
            className="object-cover opacity-0 transition duration-500 group-hover:scale-105 group-hover:opacity-100"
          />
        )}
        {!product.availableForSale ? (
          <span className="absolute bottom-3 left-3 rounded-full bg-wine-deep px-3 py-1 text-xs font-semibold text-ivory">Sold out</span>
        ) : (
          onSale && (
            <span className="absolute bottom-3 left-3 rounded-full bg-rani px-3 py-1 text-xs font-semibold text-ivory">Save {saving}%</span>
          )
        )}
      </div>
      <h3 className="text-base leading-tight sm:text-lg">{name}</h3>
      {details.length > 0 && <p className="mt-1 line-clamp-1 text-xs text-wine/75">{details.join(' · ')}</p>}
      <p className="mt-1.5 text-sm font-semibold">
        {formatMoney(price)}
        {onSale && <s className="ml-2 font-normal text-wine/70">{formatMoney(compare)}</s>}
      </p>
    </Link>
  );
}

export function ProductGrid({ products }: { products: Card[] }) {
  return (
    <div className="grid grid-cols-2 gap-x-4 gap-y-8 md:grid-cols-4">
      {products.map((p, i) => (
        <ProductCard key={p.id} product={p} priority={i < 4} />
      ))}
    </div>
  );
}
