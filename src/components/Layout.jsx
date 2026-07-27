import { Link, NavLink, Outlet } from 'react-router-dom'

/**
 * App shell. Exercises Ply deliberately — `units-container`, a semantic <nav>
 * (Ply auto-styles semantic elements), and `btn` variants — so a deployed
 * preview visually proves the stylesheet loaded. Unstyled output means the
 * `ply-css` import in main.jsx is broken.
 */
export function Layout() {
  return (
    <>
      <header>
        <nav className="units-container">
          <Link to="/">Storefront</Link>
          <NavLink to="/" className="btn btn-primary">
            Home
          </NavLink>
          {/* Hardcoded slug until phase 3 loads the real category list. */}
          <NavLink to="/category/smartphones" className="btn btn-secondary">
            Browse
          </NavLink>
          <NavLink to="/cart" className="btn btn-outline">
            Cart
          </NavLink>
        </nav>
      </header>

      <main className="units-container">
        <Outlet />
      </main>
    </>
  )
}
