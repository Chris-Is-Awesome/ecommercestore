import { NavLink } from 'react-router-dom'
import { humanizeSlug } from '../lib/format.js'
import styles from './CategoryFilter.module.css'

/**
 * Category chips. Each is a real link so a filtered listing is shareable and
 * the back button works — the filter lives in the URL, not component state.
 *
 * @param {{categories: string[]}} props
 */
export function CategoryFilter({ categories }) {
  const chipClass = ({ isActive }) => `btn btn-sm ${isActive ? 'btn-primary' : 'btn-outline'}`

  return (
    <nav aria-label="Filter by category" className={styles.filter}>
      <NavLink to="/category" end className={chipClass}>
        All
      </NavLink>

      {categories.map((slug) => (
        <NavLink key={slug} to={`/category/${slug}`} className={chipClass}>
          {humanizeSlug(slug)}
        </NavLink>
      ))}
    </nav>
  )
}
