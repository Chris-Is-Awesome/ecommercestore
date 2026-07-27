import { useParams } from 'react-router-dom'

export function ProductDetail() {
  const { id } = useParams()

  return (
    <section>
      <h1>Product {id}</h1>
      <p>Phase 4 loads this product from /products/{id}.</p>
    </section>
  )
}
