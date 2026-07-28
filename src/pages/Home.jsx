import { useEffect } from 'react'
import { ProductCard } from '../components/ProductCard.jsx'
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

      {status === 'success' && featured.length > 0 && (
        <div className="units-row equal-height gap fade-in">
          {featured.map((product) => (
            <div key={product.id} className="unit-25 tablet-unit-50 phone-unit-100">
              <ProductCard product={product} />
            </div>
          ))}
        </div>
      )}
    </section>
  )
}
