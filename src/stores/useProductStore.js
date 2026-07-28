import { create } from 'zustand'
import { fetchFeaturedProducts } from '../api/products.js'

/**
 * Product data shared across pages.
 *
 * `status` is an enum rather than an `isLoading` boolean because a boolean
 * cannot distinguish "loaded, but empty" from "failed" — and DummyJSON forces
 * that distinction by answering unknown collections with 200 + an empty array.
 *
 * Phases 3-4 extend this store with category and detail state.
 */
export const useProductStore = create((set, get) => ({
  /** @type {object[]} */
  featured: [],
  /** @type {'idle'|'loading'|'success'|'error'} */
  status: 'idle',
  /** @type {string|null} */
  error: null,

  /**
   * Load the featured products. Safe to call repeatedly: an in-flight request
   * short-circuits, which also absorbs React StrictMode's intentional
   * double-invocation of effects in development.
   */
  fetchFeatured: async () => {
    if (get().status === 'loading') return

    set({ status: 'loading', error: null })

    try {
      const featured = await fetchFeaturedProducts({ limit: 8 })
      set({ featured, status: 'success', error: null })
    } catch (error) {
      set({
        featured: [],
        status: 'error',
        error: error.message ?? 'Something went wrong loading products.',
      })
    }
  },
}))
