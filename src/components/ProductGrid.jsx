import { ProductCard } from './ProductCard.jsx'

/**
 * Responsive product grid: 4 across on desktop, 2 on tablet, 1 on phone —
 * the shape CLAUDE.md prescribes. Shared by the home page and the listing.
 *
 * @param {{products: object[]}} props
 */
export function ProductGrid({ products }) {
  return (
    <div className="units-row equal-height gap fade-in">
      {products.map((product) => (
        <div key={product.id} className="unit-25 tablet-unit-50 phone-unit-100">
          <ProductCard product={product} />
        </div>
      ))}
    </div>
  )
}
