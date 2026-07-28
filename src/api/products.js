/**
 * The only place the app talks to DummyJSON. Components must never call
 * `fetch` directly — this module owns URL construction, response unwrapping,
 * and error handling.
 *
 * The pure helpers (`toProductSummary`, `unwrapList`) are exported separately
 * from the I/O so they can be tested without a network.
 */

const BASE_URL = 'https://dummyjson.com'

/**
 * Map a raw DummyJSON product to the fields the UI actually uses.
 *
 * `brand` is missing on 92 of the 194 products, so it is normalised to `null`
 * rather than left `undefined` — callers then have a single falsy case to
 * check instead of rendering a blank gap.
 *
 * @param {object} raw
 * @returns {{
 *   id: number, title: string, description: string, category: string,
 *   price: number, discountPercentage: number, rating: number, stock: number,
 *   brand: string|null, thumbnail: string, images: string[],
 *   availabilityStatus: string|null
 * }}
 */
export function toProductSummary(raw) {
  if (!raw || typeof raw !== 'object') {
    throw new TypeError('toProductSummary expects a product object')
  }

  return {
    id: raw.id,
    title: raw.title ?? '',
    description: raw.description ?? '',
    category: raw.category ?? '',
    price: raw.price ?? 0,
    discountPercentage: raw.discountPercentage ?? 0,
    rating: raw.rating ?? 0,
    stock: raw.stock ?? 0,
    brand: raw.brand ?? null,
    thumbnail: raw.thumbnail ?? '',
    images: Array.isArray(raw.images) ? raw.images : [],
    availabilityStatus: raw.availabilityStatus ?? null,
  }
}

/**
 * Unwrap a DummyJSON list response of the shape
 * `{ products, total, skip, limit }` into mapped products plus pagination.
 *
 * An empty `products` array is valid, not an error: DummyJSON answers an
 * unknown category with `200 {products: [], total: 0}` rather than a 404.
 *
 * @param {object} payload
 * @returns {{products: object[], total: number, skip: number, limit: number}}
 */
export function unwrapList(payload) {
  if (!payload || !Array.isArray(payload.products)) {
    throw new TypeError('Malformed DummyJSON list response: expected a products array')
  }

  return {
    products: payload.products.map(toProductSummary),
    total: payload.total ?? payload.products.length,
    skip: payload.skip ?? 0,
    limit: payload.limit ?? payload.products.length,
  }
}

/**
 * GET a DummyJSON path and parse JSON, turning non-2xx into a thrown Error.
 * Network-level failures reject on their own and are left to propagate.
 */
async function getJson(path, { signal } = {}) {
  const response = await fetch(`${BASE_URL}${path}`, { signal })

  if (!response.ok) {
    throw new Error(`DummyJSON request failed: ${response.status} ${response.statusText}`)
  }

  return response.json()
}

/**
 * Featured products for the home page.
 *
 * DummyJSON has no "featured" flag, so highest-rated stands in for it. Sorting
 * server-side keeps this to one request; the alternative (fetch all, sort
 * locally) would pull 194 products to show 8.
 *
 * @param {{limit?: number, signal?: AbortSignal}} [options]
 * @returns {Promise<object[]>}
 */
export async function fetchFeaturedProducts({ limit = 8, signal } = {}) {
  const payload = await getJson(`/products?sortBy=rating&order=desc&limit=${limit}`, { signal })
  return unwrapList(payload).products
}
