// All GraphQL lives here. Fragments keep every query returning the same shape.
const MONEY = 'amount currencyCode';

const PRODUCT_CARD = `
  fragment ProductCard on Product {
    id handle title availableForSale
    priceRange { minVariantPrice { ${MONEY} } }
    compareAtPriceRange { minVariantPrice { ${MONEY} } }
    images(first: 2) { nodes { url altText } }
  }`;

// A card with sizes and "Add to cart". More than 10 sizes: the rest are on the product page.
const SHOP_CARD = `
  fragment ShopCard on Product {
    ...ProductCard
    description
    variants(first: 10) {
      nodes { id title availableForSale price { ${MONEY} } compareAtPrice { ${MONEY} } }
    }
  } ${PRODUCT_CARD}`;

// Every cart query/mutation returns ALL of this, so the UI never gets a half-empty cart.
const CART = `
  fragment CartFields on Cart {
    id checkoutUrl totalQuantity
    cost { subtotalAmount { ${MONEY} } totalAmount { ${MONEY} } }
    lines(first: 100) {
      nodes {
        id quantity
        merchandise {
          ... on ProductVariant {
            id title price { ${MONEY} } compareAtPrice { ${MONEY} }
            product {
              id title handle featuredImage { url altText }
              variants(first: 10) { nodes { id title availableForSale price { ${MONEY} } } }
            }
          }
        }
      }
    }
  }`;

export const PRODUCTS_QUERY = `
  query Products($first: Int!) {
    products(first: $first, sortKey: BEST_SELLING) { nodes { ...ProductCard } }
  } ${PRODUCT_CARD}`;

export const PRODUCT_QUERY = `
  query Product($handle: String!) {
    product(handle: $handle) {
      ...ProductCard
      description descriptionHtml vendor
      seo { title description }
      featuredImage { url altText }
      gallery: images(first: 20) { nodes { url altText } }
      options { name optionValues { name } }
      variants(first: 100) {
        nodes { id title availableForSale price { ${MONEY} } compareAtPrice { ${MONEY} } selectedOptions { name value } }
      }
    }
  } ${PRODUCT_CARD}`;

export const COLLECTION_QUERY = `
  query Collection($handle: String!, $after: String) {
    collection(handle: $handle) {
      title description
      seo { title description }
      image { url altText }
      products(first: 24, after: $after) {
        pageInfo { hasNextPage endCursor }
        nodes { ...ShopCard }
      }
    }
    products(first: 4, sortKey: BEST_SELLING) { nodes { ...ShopCard } }
  } ${SHOP_CARD}`;

// Offers in the cart and "Try both" on product pages.
export const CATALOG_QUERY = `
  query Catalog {
    products(first: 4, sortKey: BEST_SELLING) { nodes { ...ShopCard } }
  } ${SHOP_CARD}`;

export const SEARCH_QUERY = `
  query Search($query: String!) {
    products(first: 24, query: $query) { nodes { ...ProductCard } }
  } ${PRODUCT_CARD}`;

export const MENU_QUERY = `
  query Menu($handle: String!) {
    menu(handle: $handle) { items { title url items { title url } } }
    shop { primaryDomain { host } }
  }`;

export const HOME_QUERY = `
  query Home {
    products(first: 8, sortKey: BEST_SELLING) { nodes { ...ProductCard } }
  } ${PRODUCT_CARD}`;

// Which collections have products right now.
export const STOCK_QUERY = `
  query Stock {
    collections(first: 50) { nodes { handle products(first: 1) { nodes { id } } } }
  }`;

export const PAGE_QUERY = `
  query Page($handle: String!) {
    page(handle: $handle) { title body seo { title description } }
  }`;

export const POLICIES_QUERY = `
  query Policies {
    shop {
      privacyPolicy { title body }
      refundPolicy { title body }
      shippingPolicy { title body }
      termsOfService { title body }
    }
  }`;

// ponytail: first 250 of each; paginate when the catalog grows past that.
export const SITEMAP_QUERY = `
  query Sitemap {
    products(first: 250) { nodes { handle updatedAt } }
    collections(first: 250) { nodes { handle updatedAt } }
  }`;

export const CART_QUERY = `
  query Cart($id: ID!) { cart(id: $id) { ...CartFields } } ${CART}`;

export const CART_CREATE = `
  mutation CartCreate($lines: [CartLineInput!]) {
    cartCreate(input: { lines: $lines }) { cart { ...CartFields } userErrors { message } }
  } ${CART}`;

export const CART_ADD = `
  mutation CartAdd($cartId: ID!, $lines: [CartLineInput!]!) {
    cartLinesAdd(cartId: $cartId, lines: $lines) { cart { ...CartFields } userErrors { message } }
  } ${CART}`;

export const CART_UPDATE = `
  mutation CartUpdate($cartId: ID!, $lines: [CartLineUpdateInput!]!) {
    cartLinesUpdate(cartId: $cartId, lines: $lines) { cart { ...CartFields } userErrors { message } }
  } ${CART}`;

export const CART_REMOVE = `
  mutation CartRemove($cartId: ID!, $lineIds: [ID!]!) {
    cartLinesRemove(cartId: $cartId, lineIds: $lineIds) { cart { ...CartFields } userErrors { message } }
  } ${CART}`;
