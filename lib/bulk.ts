import { MIN_BULK_BOXES } from '@/lib/site';

// The bulk quote form's choices. The page shows them and app/api/bulk-order checks the answers against them.
export const PRODUCTS = ['Khajur Paak', 'Satvik Peya', 'Peanut Pista Laddu', 'Millet Delight', 'Other Products'];

export const QUANTITIES = [
  `${MIN_BULK_BOXES} to 500 boxes`,
  '501 to 1,000 boxes',
  '1,001 to 2,500 boxes',
  'More than 2,500 boxes',
  `Only one time, ${MIN_BULK_BOXES} boxes or more`,
];

export const BUSINESS_TYPES = [
  'Retail shop or supermarket',
  'Distributor or wholesaler',
  'Hotel, restaurant or cafe',
  'Online store',
  'Company gifts',
  'Wedding or event planner',
  'Wedding or family function',
  'Other',
];

export const TIMELINES = ['As soon as possible', 'Within 1 month', 'In 1 to 3 months', 'Later, I am comparing prices'];

export const LOGO_MAX_MB = 4; // Vercel accepts at most 4.5 MB in one request
/** Only links to our own logo store may reach the sheet: they are put into a formula there. */
export const LOGO_URL = /^https:\/\/[a-z0-9]+\.public\.blob\.vercel-storage\.com\/logos\/[\w.-]+$/i;
export type LogoAnswer = { name: string; url: string; busy: boolean };
