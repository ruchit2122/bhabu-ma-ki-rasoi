import Image from 'next/image';
import Link from 'next/link';
import type { ProductCard as Card } from '@/types';
import { formatMoney } from '@/lib/utils';

// The ONE product tile. Every grid (home, collection, search, recommendations) uses it.
export default function ProductCard({ product, priority = false }: { product: Card; priority?: boolean }) {
  const [first, second] = product.images.nodes;
  const price = product.priceRange.minVariantPrice;
  const compare = product.compareAtPriceRange.minVariantPrice;
  const onSale = Number(compare.amount) > Number(price.amount);

  return (
    <Link href={`/products/${product.handle}`} className="group block">
      <div className="relative mb-2 aspect-square overflow-hidden bg-gray-50">
        {first && (
          <Image
            src={first.url}
            alt={first.altText || product.title}
            fill
            priority={priority}
            sizes="(max-width: 768px) 50vw, 25vw"
            className={`object-cover transition-opacity duration-300 ${second ? 'group-hover:opacity-0' : ''}`}
          />
        )}
        {second && (
          <Image
            src={second.url}
            alt={second.altText || product.title}
            fill
            sizes="(max-width: 768px) 50vw, 25vw"
            className="object-cover opacity-0 transition-opacity duration-300 group-hover:opacity-100"
          />
        )}
        {!product.availableForSale && (
          <span className="absolute left-2 top-2 bg-white px-2 py-1 text-[10px] uppercase">Sold out</span>
        )}
      </div>
      <h3 className="text-sm">{product.title}</h3>
      <p className="text-sm">
        {formatMoney(price)}
        {onSale && <s className="ml-2 text-gray-400">{formatMoney(compare)}</s>}
      </p>
    </Link>
  );
}

export function ProductGrid({ products }: { products: Card[] }) {
  return (
    <div className="grid grid-cols-2 gap-4 md:grid-cols-4">
      {products.map((p, i) => (
        <ProductCard key={p.id} product={p} priority={i < 4} />
      ))}
    </div>
  );
}
