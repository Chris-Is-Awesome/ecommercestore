import { afterEach, describe, expect, it, vi } from 'vitest'
import {
  fetchCategories,
  fetchFeaturedProducts,
  fetchProducts,
  toProductSummary,
  unwrapList,
} from './products.js'

/** Minimal stand-in for a raw DummyJSON product. */
function rawProduct(overrides = {}) {
  return {
    id: 1,
    title: 'Essence Mascara Lash Princess',
    description: 'A popular mascara.',
    category: 'beauty',
    price: 9.99,
    discountPercentage: 10.48,
    rating: 2.56,
    stock: 99,
    brand: 'Essence',
    thumbnail: 'https://cdn.dummyjson.com/thumbnail.webp',
    images: ['https://cdn.dummyjson.com/1.webp'],
    availabilityStatus: 'In Stock',
    ...overrides,
  }
}

function jsonResponse(body, { ok = true, status = 200, statusText = 'OK' } = {}) {
  return { ok, status, statusText, json: async () => body }
}

afterEach(() => {
  vi.unstubAllGlobals()
})

describe('toProductSummary', () => {
  it('maps the fields the UI uses', () => {
    const result = toProductSummary(rawProduct())

    expect(result).toMatchObject({
      id: 1,
      title: 'Essence Mascara Lash Princess',
      category: 'beauty',
      price: 9.99,
      discountPercentage: 10.48,
      rating: 2.56,
      stock: 99,
      brand: 'Essence',
      availabilityStatus: 'In Stock',
    })
  })

  it('normalises a missing brand to null', () => {
    // 92 of DummyJSON's 194 products have no brand field at all.
    const { brand } = toProductSummary(rawProduct({ brand: undefined }))
    expect(brand).toBeNull()
  })

  it('defaults a missing images array to empty', () => {
    expect(toProductSummary(rawProduct({ images: undefined })).images).toEqual([])
  })

  it('rejects a non-object', () => {
    expect(() => toProductSummary(null)).toThrow(TypeError)
  })
})

describe('unwrapList', () => {
  it('unwraps products and pagination', () => {
    const result = unwrapList({
      products: [rawProduct(), rawProduct({ id: 2 })],
      total: 194,
      skip: 0,
      limit: 2,
    })

    expect(result.products).toHaveLength(2)
    expect(result.products[1].id).toBe(2)
    expect(result.total).toBe(194)
  })

  it('treats an empty product list as valid, not an error', () => {
    // DummyJSON answers an unknown category with 200 + an empty array.
    const result = unwrapList({ products: [], total: 0, skip: 0, limit: 0 })
    expect(result.products).toEqual([])
    expect(result.total).toBe(0)
  })

  it('throws on a malformed payload', () => {
    expect(() => unwrapList({})).toThrow(TypeError)
    expect(() => unwrapList(null)).toThrow(TypeError)
  })
})

describe('fetchFeaturedProducts', () => {
  it('requests the top-rated products and returns them mapped', async () => {
    const fetchMock = vi
      .fn()
      .mockResolvedValue(jsonResponse({ products: [rawProduct()], total: 194, skip: 0, limit: 8 }))
    vi.stubGlobal('fetch', fetchMock)

    const products = await fetchFeaturedProducts()

    const [url] = fetchMock.mock.calls[0]
    expect(url).toContain('/products?')
    expect(url).toContain('sortBy=rating')
    expect(url).toContain('order=desc')
    expect(url).toContain('limit=8')
    expect(products).toHaveLength(1)
    expect(products[0].title).toBe('Essence Mascara Lash Princess')
  })

  it('honours a custom limit', async () => {
    const fetchMock = vi
      .fn()
      .mockResolvedValue(jsonResponse({ products: [], total: 0, skip: 0, limit: 4 }))
    vi.stubGlobal('fetch', fetchMock)

    await fetchFeaturedProducts({ limit: 4 })

    expect(fetchMock.mock.calls[0][0]).toContain('limit=4')
  })

  it('throws on a non-2xx response', async () => {
    vi.stubGlobal(
      'fetch',
      vi
        .fn()
        .mockResolvedValue(
          jsonResponse({}, { ok: false, status: 500, statusText: 'Internal Server Error' })
        )
    )

    await expect(fetchFeaturedProducts()).rejects.toThrow(/500/)
  })

  it('propagates a network failure', async () => {
    vi.stubGlobal('fetch', vi.fn().mockRejectedValue(new Error('Failed to fetch')))

    await expect(fetchFeaturedProducts()).rejects.toThrow('Failed to fetch')
  })
})

describe('fetchCategories', () => {
  it('returns the slug array', async () => {
    const fetchMock = vi.fn().mockResolvedValue(jsonResponse(['beauty', 'home-decoration']))
    vi.stubGlobal('fetch', fetchMock)

    await expect(fetchCategories()).resolves.toEqual(['beauty', 'home-decoration'])
    expect(fetchMock.mock.calls[0][0]).toContain('/products/category-list')
  })

  it('throws when the payload is not an array', async () => {
    vi.stubGlobal('fetch', vi.fn().mockResolvedValue(jsonResponse({ categories: [] })))

    await expect(fetchCategories()).rejects.toThrow(TypeError)
  })
})

describe('fetchProducts', () => {
  it('requests the unfiltered list when no slug is given', async () => {
    const fetchMock = vi
      .fn()
      .mockResolvedValue(jsonResponse({ products: [rawProduct()], total: 194, skip: 0, limit: 30 }))
    vi.stubGlobal('fetch', fetchMock)

    const result = await fetchProducts()

    const [url] = fetchMock.mock.calls[0]
    expect(url).toContain('/products?')
    expect(url).not.toContain('/category/')
    expect(result.total).toBe(194)
    expect(result.products[0].brand).toBe('Essence')
  })

  it('requests the category endpoint when a slug is given', async () => {
    const fetchMock = vi
      .fn()
      .mockResolvedValue(jsonResponse({ products: [], total: 0, skip: 0, limit: 30 }))
    vi.stubGlobal('fetch', fetchMock)

    await fetchProducts({ slug: 'smartphones' })

    expect(fetchMock.mock.calls[0][0]).toContain('/products/category/smartphones')
  })

  it('encodes a slug so it cannot break out of the path', async () => {
    const fetchMock = vi
      .fn()
      .mockResolvedValue(jsonResponse({ products: [], total: 0, skip: 0, limit: 30 }))
    vi.stubGlobal('fetch', fetchMock)

    await fetchProducts({ slug: 'not/a real' })

    expect(fetchMock.mock.calls[0][0]).toContain('not%2Fa%20real')
  })

  it('treats an unknown category as an empty result, not an error', async () => {
    // DummyJSON answers an unknown category with 200 + an empty array.
    vi.stubGlobal(
      'fetch',
      vi.fn().mockResolvedValue(jsonResponse({ products: [], total: 0, skip: 0, limit: 0 }))
    )

    const result = await fetchProducts({ slug: 'nonsense' })

    expect(result.products).toEqual([])
    expect(result.total).toBe(0)
  })

  it('passes pagination through', async () => {
    const fetchMock = vi
      .fn()
      .mockResolvedValue(jsonResponse({ products: [], total: 0, skip: 60, limit: 12 }))
    vi.stubGlobal('fetch', fetchMock)

    await fetchProducts({ limit: 12, skip: 60 })

    const [url] = fetchMock.mock.calls[0]
    expect(url).toContain('limit=12')
    expect(url).toContain('skip=60')
  })
})
