import { useParams } from 'react-router-dom'

export function Category() {
  const { slug } = useParams()

  return (
    <section>
      <h1>Category: {slug}</h1>
      <p>Phase 3 lists products in this category, filtered via the DummyJSON category endpoints.</p>
    </section>
  )
}
