export type Money = { amount: string; currencyCode: string };
export type Image = { url: string; altText: string | null };

export type ProductCard = {
  id: string;
  handle: string;
  title: string;
  availableForSale: boolean;
  priceRange: { minVariantPrice: Money };
  compareAtPriceRange: { minVariantPrice: Money };
  images: { nodes: Image[] };
};

export type ShopCard = ProductCard & {
  description: string;
  variants: { nodes: { id: string; title: string; availableForSale: boolean; price: Money; compareAtPrice: Money | null }[] };
};

export type Variant = {
  id: string;
  title: string;
  availableForSale: boolean;
  price: Money;
  compareAtPrice: Money | null;
  selectedOptions: { name: string; value: string }[];
};

export type Product = ProductCard & {
  description: string;
  descriptionHtml: string;
  vendor: string;
  seo: { title: string | null; description: string | null };
  featuredImage: Image | null;
  gallery: { nodes: Image[] };
  options: { name: string; optionValues: { name: string }[] }[];
  variants: { nodes: Variant[] };
};

export type Collection = {
  title: string;
  description: string;
  seo: { title: string | null; description: string | null };
  image: Image | null;
  products: { pageInfo: { hasNextPage: boolean; endCursor: string | null }; nodes: ShopCard[] };
};

export type Pack = Pick<Variant, 'id' | 'title' | 'availableForSale' | 'price'>;

export type CartLine = {
  id: string;
  quantity: number;
  merchandise: {
    id: string;
    title: string;
    price: Money;
    compareAtPrice: Money | null;
    product: {
      id: string;
      title: string;
      handle: string;
      featuredImage: Image | null;
      variants: { nodes: Pack[] };
    };
  };
};

export type Cart = {
  id: string;
  checkoutUrl: string;
  totalQuantity: number;
  cost: { subtotalAmount: Money; totalAmount: Money };
  lines: { nodes: CartLine[] };
};

export type MenuItem = { title: string; url: string; items?: MenuItem[] };
