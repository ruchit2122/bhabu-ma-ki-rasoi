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
| [Lenis](https://lenis.dev) | Smooth scrolling on every page |
| [GSAP](https://gsap.com) | Scroll animations on the home page |
| [Shopify Storefront API](https://shopify.dev/docs/api/storefront) (GraphQL) | Gets products and collections, and manages the cart |
| Shopify Checkout | Payment, tax and shipping (hosted by Shopify) |
| Shopify Webhooks | Updates the site when a product changes in Shopify |
| Meta Pixel + Conversions API *(optional)* | Facebook and Instagram ad tracking |
| [Vercel](https://vercel.com) | Hosting (recommended) |

Lenis and GSAP are the only extra npm packages. Shopify is called with plain `fetch`.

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
- Product page: swipe gallery, size cards with price per 100 g, delivery date, Add to cart, Buy now, "Try both", buy bar on phones, size popup on Add to cart, offers, ingredients, nutrition, facts and questions
- Collection pages (one template for all): category banner, quick category links, product cards with size choice and Add to cart
- Search
- Slide-out cart drawer: progress bar, "take the bigger pack" and "add another taste" offers, savings, checkout
- Shopify Pages (About, Contact…) and policies (Privacy, Refund, Shipping, Terms)
- Menu managed from Shopify admin (no code changes needed). On phones it opens as a brass spice box: each bowl is a category
- Moving 3D icons on the home page (they stand still for visitors who ask their device for less motion)
- A soft sound on click and a tiny tick on scroll, with a speaker button to turn them off
- SEO: sitemap, robots.txt, product structured data, redirects from old Shopify URLs
- Prices shown in Indian format (₹)

---

## Change things yourself

| What | Where |
|---|---|
| Phone, email, WhatsApp, Instagram, Facebook, map, FSSAI number | `lib/site.ts` (one place, the whole site follows) |
| Footer links | `HELP_LINKS` and `LEGAL_LINKS` in `app/layout.tsx` |
| Categories (home page, footer and phone menu) | `lib/categories.ts`. A category without products hides itself |
| Product page facts (ingredients, shelf life, questions) | `lib/product-details.ts`: copy a block for a new product |
| Customer reviews | `REVIEWS` in `lib/reviews.ts`: copy a line and change it |
| WhatsApp questions | `QUESTIONS` in `app/page.tsx` |
| Sounds | Replace `tap.wav` or `scroll.wav` in `public/sounds/`. Volume: `LOUDNESS` in `components/Sound.tsx` |
| Icons on the home page | `public/brand/icons/`: `.avif` is the moving one, `.webp` the same icon standing still. Keep the file names |
| Top menu links | Shopify admin → Online Store → Navigation → `main-menu` |
| Colours | The first lines of `app/globals.css` |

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
components/             Navbar, CartDrawer, ProductCard, ProductForm, Icon, Sound, HomeMotion, MetaPixel
context/CartContext.tsx Cart state shared across the site
lib/
  site.ts               Phone, email, social links, FSSAI number
  categories.ts         The shop's categories and their photos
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
| `PABBLY_WEBHOOK_URL` | For bulk orders in a Google Sheet | Pabbly Connect → your workflow → trigger "Webhook by Pabbly" |
| `BLOB_READ_WRITE_TOKEN` or `BLOB_STORE_ID` | For logos from the bulk order form | Vercel → Storage → create a **public** Blob store and connect it. Vercel sets it for you |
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
