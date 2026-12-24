# Bhabu Ma ki Rasoi

The online store for **Bhabu Ma ki Rasoi**.

This is a **headless Shopify** store:
- **Shopify** handles the business side: products, prices, stock, cart, checkout, payments and orders.
- **This website** (built with Next.js) is what customers see. It has its own design and loads fast.

There is no database to run. Shopify stores all the data, and this website reads it.

---

## Technology used

| Technology | What it does here |
|---|---|
| [Next.js 16](https://nextjs.org) (App Router) | The website framework: pages, routing, SEO, caching |
| [React 19](https://react.dev) | Builds the user interface |
| [TypeScript](https://www.typescriptlang.org) | JavaScript with types, which catches mistakes early |
| [Tailwind CSS 4](https://tailwindcss.com) | Styling |
| [Shopify Storefront API](https://shopify.dev/docs/api/storefront) (GraphQL) | Gets products and collections, and manages the cart |
| Shopify Checkout | Payment, tax and shipping (hosted by Shopify) |
| Shopify Webhooks | Updates the site when a product changes in Shopify |
| Meta Pixel + Conversions API *(optional)* | Facebook and Instagram ad tracking |
| [Vercel](https://vercel.com) | Hosting (recommended) |

No extra npm packages are needed. Shopify is called with plain `fetch`.

---

## How it works

```
Customer ──▶ Website (Next.js on Vercel) ──▶ Shopify Storefront API
                  │                               (products, cart)
                  │ "Checkout" button
                  ▼
            Shopify Checkout ──▶ Order appears in Shopify Admin
```

1. **Browsing:** product and collection pages are built on the server and cached for 1 hour.
2. **Product changes:** when you edit a product in Shopify, a webhook refreshes the site automatically.
3. **Cart:** the cart is stored in Shopify. The browser only remembers the cart ID.
4. **Checkout:** customers are sent to Shopify's secure checkout. This site never handles payment.

---

## Features

- Home page with best-selling products
- Product page: image gallery, size/variant picker, Add to cart, Buy now, "You may also like"
- Collection pages with pagination (one page template for all collections)
- Search
- Slide-out cart drawer (change quantity, remove items, checkout)
- Shopify Pages (About, Contact…) and policies (Privacy, Refund, Shipping, Terms)
- Menu managed from Shopify admin (no code changes needed)
- SEO: sitemap, robots.txt, product structured data, redirects from old Shopify URLs
- Prices shown in Indian format (₹)

---

## Folder structure

```
app/                    Website pages
  page.tsx              Home page
  products/[handle]/    Product page
  collections/[handle]/ Collection page
  search/               Search page
  pages/[handle]/       Shopify pages (About, Contact…)
  policies/[handle]/    Privacy, Refund, Shipping, Terms
  api/shopify/webhook/  Receives Shopify webhooks
  sitemap.ts, robots.ts SEO files
components/             Navbar, CartDrawer, ProductCard, ProductForm, MetaPixel
context/CartContext.tsx Cart state shared across the site
lib/
  shopify.ts            The only file that calls Shopify
  queries.ts            All Shopify GraphQL queries
  cart.ts               Cart actions (create, add, update, remove)
  utils.ts              Price formatting, menu links, Pixel events
  meta.ts               Meta Conversions API (purchase tracking)
types/index.ts          Data types (Product, Cart…)
.env.example            List of all settings (copy to .env.local)
```

---

## Run it on your computer

You need: **Node.js 20+**

```bash
git clone https://github.com/ruchit2122/bhabu-ma-ki-rasoi.git
cd bhabu-ma-ki-rasoi
npm install
cp .env.example .env.local      # then fill in your Shopify keys
npm run dev                     # open http://localhost:3000
```

| Command | What it does |
|---|---|
| `npm run dev` | Start the site locally |
| `npm run build` | Build for production |
| `npm start` | Run the production build |
| `npm run lint` | Check the code for problems |

---

## Settings (`.env.local`)

| Setting | Required | Where to get it |
|---|---|---|
| `NEXT_PUBLIC_SHOPIFY_STORE_DOMAIN` | ✅ | Your `xxxx.myshopify.com` domain |
| `NEXT_PUBLIC_SHOPIFY_STOREFRONT_ACCESS_TOKEN` | ✅ | Shopify → Sales channels → Headless → Storefront API → Public token |
| `SHOPIFY_STOREFRONT_PRIVATE_TOKEN` | ✅ | Same page → Private token (**keep secret**) |
| `NEXT_PUBLIC_SITE_URL` | ✅ | `http://localhost:3000` locally, your real domain when live |
| `NEXT_PUBLIC_LOCALE` | ✅ | `en-IN` (already set) |
| `SHOPIFY_ACCOUNT_URL` | Optional | Shopify → Settings → Customer accounts |
| `SHOPIFY_WEBHOOK_SECRET` | After deploy | Shopify → Settings → Notifications → Webhooks |
| `NEXT_PUBLIC_META_PIXEL_ID` | Optional | Meta Events Manager → your Pixel ID |
| `META_CONVERSIONS_API_TOKEN` | Optional | Meta Events Manager → Settings → Conversions API |

> Never commit `.env.local`. It holds secret keys and git already ignores it.

---

## Shopify setup checklist

- [ ] Install the **Headless** sales channel and copy the tokens
- [ ] Create a menu with the handle **`main-menu`** (Online Store → Navigation)
- [ ] Create an automated collection with the handle **`all`** (condition: price > 0)
- [ ] Fill in your policies (Settings → Policies)
- [ ] After deploying, add webhooks to `https://yourdomain.com/api/shopify/webhook`

---

## Deploy

1. Import this repo on [Vercel](https://vercel.com/new).
2. Add the same settings from `.env.local` in Vercel → Settings → Environment Variables.
3. Deploy, then connect your domain.
