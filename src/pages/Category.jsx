import { useEffect } from 'react'
import { useParams } from 'react-router-dom'
import { CategoryFilter } from '../components/CategoryFilter.jsx'
import { ProductGrid } from '../components/ProductGrid.jsx'
import { humanizeSlug } from '../lib/format.js'
import { useProductStore } from '../stores/useProductStore.js'

export function Category() {
  // Undefined on /category, which means "all products".
  const { slug } = useParams()
  const activeSlug = slug ?? null

  const categories = useProductStore((state) => state.categories)
  const fetchCategories = useProductStore((state) => state.fetchCategories)
  const listing = useProductStore((state) => state.listing)
  const listingTotal = useProductStore((state) => state.listingTotal)
  const listingStatus = useProductStore((state) => state.listingStatus)
  const listingError = useProductStore((state) => state.listingError)
  const fetchListing = useProductStore((state) => state.fetchListing)

  useEffect(() => {
    fetchCategories()
  }, [fetchCategories])

  useEffect(() => {
    fetchListing(activeSlug)
  }, [fetchListing, activeSlug])

  const heading = activeSlug ? humanizeSlug(activeSlug) : 'All products'
  const isBusy = listingStatus === 'idle' || listingStatus === 'loading'

  return (
    <section>
      <h1>{heading}</h1>

      {categories.length > 0 && <CategoryFilter categories={categories} />}

      {isBusy && (
        <div role="status" aria-live="polite" className="padding-xl align-center">
          <span className="loader" />
          <span className="sr-only">Loading products…</span>
        </div>
      )}

      {listingStatus === 'error' && (
        <div role="alert" className="padding-lg">
          <p className="error">Could not load products. {listingError}</p>
          <button
            type="button"
            className="btn btn-primary"
            onClick={() => fetchListing(activeSlug)}
          >
            Try again
          </button>
        </div>
      )}

      {listingStatus === 'success' && listing.length === 0 && (
        <p className="padding-lg">
          No products found{activeSlug ? ` in ${humanizeSlug(activeSlug)}` : ''}.
        </p>
      )}

      {listingStatus === 'success' && listing.length > 0 && (
        <>
          <p className="text-secondary" aria-live="polite">
            Showing {listing.length} of {listingTotal}
            {activeSlug ? ` in ${humanizeSlug(activeSlug)}` : ' products'}
          </p>
          <ProductGrid products={listing} />
        </>
      )}
    </section>
  )
}
