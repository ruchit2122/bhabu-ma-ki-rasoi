const domain = process.env.NEXT_PUBLIC_SHOPIFY_STORE_DOMAIN;
const version = process.env.NEXT_PUBLIC_SHOPIFY_API_VERSION || '2026-10';

// One cache tag for all catalog data: any Shopify webhook refreshes everything.
// ponytail: single tag; split per product/collection if webhook traffic gets heavy.
export const SHOPIFY_TAG = 'shopify';

type GraphQLResponse<T> = { data?: T; errors?: { message: string }[] };

/**
 * The only function that talks to Shopify.
 * Server: uses the private token (if set) and Next's data cache (1h + webhook refresh).
 * Browser (cart): uses the public token; `next` options are ignored there.
 */
export async function shopifyFetch<T>(
  query: string,
  variables: Record<string, unknown> = {},
  revalidate = 3600,
): Promise<T> {
  if (!domain) throw new Error('NEXT_PUBLIC_SHOPIFY_STORE_DOMAIN is not set');
  const privateToken =
    typeof window === 'undefined' ? process.env.SHOPIFY_STOREFRONT_PRIVATE_TOKEN : undefined;

  const res = await fetch(`https://${domain}/api/${version}/graphql.json`, {
    method: 'POST',
    headers: {
      'Content-Type': 'application/json',
      ...(privateToken
        ? { 'Shopify-Storefront-Private-Token': privateToken }
        : { 'X-Shopify-Storefront-Access-Token': process.env.NEXT_PUBLIC_SHOPIFY_STOREFRONT_ACCESS_TOKEN ?? '' }),
    },
    body: JSON.stringify({ query, variables }),
    next: { revalidate, tags: [SHOPIFY_TAG] },
  });

  const json = (await res.json()) as GraphQLResponse<T>;
  if (!res.ok || json.errors?.length || !json.data) {
    throw new Error(`Shopify: ${json.errors?.map((e) => e.message).join('; ') || res.status}`);
  }
  return json.data;
}
