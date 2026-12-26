// Where a visitor came from. instrumentation-client.ts saves it on the first page (ads land on product pages),
// the bulk quote form sends it, and app/api/bulk-order writes it to the Google Sheet.
export const AD_FIELDS = ['utm_source', 'utm_medium', 'utm_campaign', 'utm_content', 'utm_term', 'gclid', 'fbclid', 'landing_page'];

const KEY = 'ad';
const DAYS = 30;

/** Keeps the last ad click. A later visit without ad details does not remove it. */
export function saveAd() {
  try {
    const query = new URLSearchParams(location.search);
    const found = AD_FIELDS.filter((f) => query.get(f)).map((f) => [f, query.get(f)]);
    if (found.length) localStorage.setItem(KEY, JSON.stringify({ ...Object.fromEntries(found), landing_page: location.pathname, at: Date.now() }));
  } catch {} // storage can be blocked: then these columns stay empty
}

export function readAd(): Record<string, string> {
  try {
    const { at, ...ad } = JSON.parse(localStorage.getItem(KEY) ?? '{}');
    return Date.now() - at < DAYS * 86_400_000 ? ad : {};
  } catch {
    return {};
  }
}
