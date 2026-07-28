import { Link } from 'react-router-dom'
import { discountedPrice, formatPrice } from '../lib/format.js'
import styles from './ProductCard.module.css'

/**
 * A single product tile.
 *
 * Ply ships no card primitive — its own `snippets/card.html` defines a local
 * `.card` class — so the surface comes from the CSS Module beside this file,
 * built on `--ply-*` tokens so both themes work.
 *
 * @param {{product: object}} props
 */
export function ProductCard({ product }) {
  const { id, title, brand, thumbnail, price, discountPercentage, rating } = product

  const hasDiscount = discountPercentage > 0
  const salePrice = discountedPrice(price, discountPercentage)
  const titleId = `product-${id}-title`

  return (
    <article className={`${styles.card} no-link-style`} aria-labelledby={titleId}>
      <Link to={`/products/${id}`} className={styles.link}>
        <img
          className={styles.thumbnail}
          src={thumbnail}
          alt={title}
          loading="lazy"
          width="300"
          height="300"
        />

        <h2 id={titleId} className={styles.title}>
          {title}
        </h2>

        {/* Missing on ~half of DummyJSON's catalogue, so never render blind. */}
        {brand && <p className={`${styles.brand} text-secondary text-sm`}>{brand}</p>}

        <p className={styles.rating}>
          <span aria-hidden="true">★</span> {rating.toFixed(2)}
          <span className="sr-only">out of 5 stars</span>
        </p>

        <p className={styles.prices}>
          <strong className={styles.price}>{formatPrice(salePrice)}</strong>
          {hasDiscount && (
            <>
              <s className={`${styles.wasPrice} text-secondary`}>{formatPrice(price)}</s>
              <span className="badge badge-green">-{Math.round(discountPercentage)}%</span>
            </>
          )}
        </p>
      </Link>
    </article>
  )
}
