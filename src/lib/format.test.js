import { describe, expect, it } from 'vitest'
import { discountedPrice, formatPrice, humanizeSlug } from './format.js'

describe('humanizeSlug', () => {
  it('title-cases a single word', () => {
    expect(humanizeSlug('beauty')).toBe('Beauty')
  })

  it('splits hyphenated slugs into words', () => {
    expect(humanizeSlug('home-decoration')).toBe('Home Decoration')
    expect(humanizeSlug('womens-jewellery')).toBe('Womens Jewellery')
    expect(humanizeSlug('mobile-accessories')).toBe('Mobile Accessories')
  })

  it('ignores empty segments from stray hyphens', () => {
    expect(humanizeSlug('mens--shirts')).toBe('Mens Shirts')
    expect(humanizeSlug('-tops-')).toBe('Tops')
  })

  it('returns an empty string for an empty slug', () => {
    expect(humanizeSlug('')).toBe('')
  })

  it('rejects a non-string', () => {
    expect(() => humanizeSlug(null)).toThrow(TypeError)
  })
})

describe('formatPrice', () => {
  it('formats a number as USD', () => {
    expect(formatPrice(9.5)).toBe('$9.50')
  })

  it('formats zero', () => {
    expect(formatPrice(0)).toBe('$0.00')
  })

  it('rejects non-numeric input', () => {
    expect(() => formatPrice('9.5')).toThrow(TypeError)
    expect(() => formatPrice(Number.NaN)).toThrow(TypeError)
  })
})

describe('discountedPrice', () => {
  it('applies a percentage discount', () => {
    expect(discountedPrice(100, 25)).toBe(75)
  })

  it('rounds to whole cents', () => {
    // 19.99 * 0.825 = 16.49175
    expect(discountedPrice(19.99, 17.5)).toBe(16.49)
  })

  it('defaults to no discount', () => {
    expect(discountedPrice(42)).toBe(42)
  })

  it('clamps out-of-range percentages', () => {
    expect(discountedPrice(50, -10)).toBe(50)
    expect(discountedPrice(50, 150)).toBe(0)
  })

  it('rejects a non-numeric price', () => {
    expect(() => discountedPrice('50', 10)).toThrow(TypeError)
  })
})
