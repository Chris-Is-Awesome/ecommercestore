const usd = new Intl.NumberFormat('en-US', {
  style: 'currency',
  currency: 'USD',
})

/**
 * Format a number as a USD price string.
 * @param {number} value
 * @returns {string} e.g. "$9.50"
 */
export function formatPrice(value) {
  if (typeof value !== 'number' || Number.isNaN(value)) {
    throw new TypeError('formatPrice expects a number')
  }
  return usd.format(value)
}

/**
 * Turn a DummyJSON category slug into a display label:
 * `"home-decoration"` → `"Home Decoration"`, `"mens-shirts"` → `"Mens Shirts"`.
 *
 * `/products/category-list` returns bare slugs, so the UI has to derive its
 * own labels.
 *
 * @param {string} slug
 * @returns {string}
 */
export function humanizeSlug(slug) {
  if (typeof slug !== 'string') {
    throw new TypeError('humanizeSlug expects a string')
  }

  return slug
    .split('-')
    .filter(Boolean)
    .map((word) => word.charAt(0).toUpperCase() + word.slice(1))
    .join(' ')
}

/**
 * Apply DummyJSON's `discountPercentage` to a price, rounded to whole cents.
 * Percentages outside 0-100 are clamped rather than trusted.
 * @param {number} price
 * @param {number} [discountPercentage=0]
 * @returns {number}
 */
export function discountedPrice(price, discountPercentage = 0) {
  if (typeof price !== 'number' || Number.isNaN(price)) {
    throw new TypeError('discountedPrice expects a numeric price')
  }
  const pct = Math.min(Math.max(discountPercentage, 0), 100)
  return Math.round(price * (1 - pct / 100) * 100) / 100
}
