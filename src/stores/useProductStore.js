import { create } from 'zustand'
import { fetchCategories, fetchFeaturedProducts, fetchProducts } from '../api/products.js'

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

  // --- Category listing -----------------------------------------------------

  /** @type {string[]} */
  categories: [],
  /** @type {'idle'|'loading'|'success'|'error'} */
  categoriesStatus: 'idle',

  /** @type {object[]} */
  listing: [],
  /** Total matching the active filter, which may exceed `listing.length`. */
  listingTotal: 0,
  /** @type {string|null} Active category slug, or null for "all products". */
  activeSlug: null,
  /** @type {'idle'|'loading'|'success'|'error'} */
  listingStatus: 'idle',
  /** @type {string|null} */
  listingError: null,

  /** Load the category slugs once; repeat calls are no-ops. */
  fetchCategories: async () => {
    const { categoriesStatus } = get()
    if (categoriesStatus === 'loading' || categoriesStatus === 'success') return

    set({ categoriesStatus: 'loading' })

    try {
      set({ categories: await fetchCategories(), categoriesStatus: 'success' })
    } catch {
      // Non-fatal: the product grid still works without the filter chips.
      set({ categories: [], categoriesStatus: 'error' })
    }
  },

  /**
   * Load the listing, optionally filtered to one category.
   * @param {string|null} slug
   */
  fetchListing: async (slug = null) => {
    const state = get()
    if (state.listingStatus === 'loading' && state.activeSlug === slug) return

    set({ listingStatus: 'loading', listingError: null, activeSlug: slug })

    try {
      const { products, total } = await fetchProducts({ slug, limit: 30 })

      // A slower earlier request must not overwrite a newer filter's results.
      if (get().activeSlug !== slug) return

      set({ listing: products, listingTotal: total, listingStatus: 'success' })
    } catch (error) {
      if (get().activeSlug !== slug) return

      set({
        listing: [],
        listingTotal: 0,
        listingStatus: 'error',
        listingError: error.message ?? 'Something went wrong loading products.',
      })
    }
  },
}))
