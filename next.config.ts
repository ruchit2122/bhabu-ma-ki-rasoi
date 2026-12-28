import type { NextConfig } from 'next';

const store = process.env.NEXT_PUBLIC_SHOPIFY_STORE_DOMAIN;

const nextConfig: NextConfig = {
  images: {
    remotePatterns: [{ protocol: 'https', hostname: 'cdn.shopify.com' }],
  },
  // Tailwind's loader for Turbopack. create-next-app adds this; without it no CSS utility works.
  turbopack: {
    rules: { '*.css': { loaders: ['@tailwindcss/turbopack'], as: '*.css' } },
  },
  async redirects() {
    return [
      // Old Shopify theme URLs → headless URLs (keeps Google rankings).
      { source: '/collections/:c/products/:p', destination: '/products/:p', permanent: true },
      { source: '/collections{/all}?', destination: '/collections/all-products', permanent: true },
      { source: '/cart', destination: '/collections/all-products', permanent: false }, // the cart is a drawer here
      // ponytail: fallback for checkout links that land on this domain. The real fix is a
      // checkout subdomain connected in Shopify (playbook §3, step 4); remove these once it's live.
      ...(store
        ? [
            { source: '/cart/c/:path*', destination: `https://${store}/cart/c/:path*`, permanent: false },
            { source: '/checkouts/:path*', destination: `https://${store}/checkouts/:path*`, permanent: false },
          ]
        : []),
    ];
  },
};

export default nextConfig;
