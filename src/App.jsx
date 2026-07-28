import { Route, Routes } from 'react-router-dom'
import { Layout } from './components/Layout.jsx'
import { Cart } from './pages/Cart.jsx'
import { Category } from './pages/Category.jsx'
import { Home } from './pages/Home.jsx'
import { NotFound } from './pages/NotFound.jsx'
import { ProductDetail } from './pages/ProductDetail.jsx'

export function App() {
  return (
    <Routes>
      <Route path="/" element={<Layout />}>
        <Route index element={<Home />} />
        {/* No slug means "all products"; the filter chips narrow it. */}
        <Route path="category" element={<Category />} />
        <Route path="category/:slug" element={<Category />} />
        <Route path="products/:id" element={<ProductDetail />} />
        <Route path="cart" element={<Cart />} />
        <Route path="*" element={<NotFound />} />
      </Route>
    </Routes>
  )
}
