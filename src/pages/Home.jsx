import { useEffect } from 'react'
import { ProductGrid } from '../components/ProductGrid.jsx'
import { useProductStore } from '../stores/useProductStore.js'

export function Home() {
  const featured = useProductStore((state) => state.featured)
  const status = useProductStore((state) => state.status)
  const error = useProductStore((state) => state.error)
  const fetchFeatured = useProductStore((state) => state.fetchFeatured)

  useEffect(() => {
    fetchFeatured()
  }, [fetchFeatured])

  return (
    <section>
      <h1>Featured products</h1>

      {(status === 'idle' || status === 'loading') && (
        <div role="status" aria-live="polite" className="padding-xl align-center">
          <span className="loader" />
          <span className="sr-only">Loading featured products…</span>
        </div>
      )}

      {status === 'error' && (
        <div role="alert" className="padding-lg">
          <p className="error">Could not load featured products. {error}</p>
          <button type="button" className="btn btn-primary" onClick={fetchFeatured}>
            Try again
          </button>
        </div>
      )}

      {status === 'success' && featured.length === 0 && (
        <p className="padding-lg">No featured products are available right now.</p>
      )}

      {status === 'success' && featured.length > 0 && <ProductGrid products={featured} />}
    </section>
  )
}
