import { describe, expect, it } from 'vitest'
import { discountedPrice, formatPrice } from './format.js'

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
