import { useEffect, useState } from 'react'
import { fetchProducts, type Product } from '../api'
import ProductCard from '../components/ProductCard'
import Status from '../components/Status'

export default function ProductList() {
  const [products, setProducts] = useState<Product[]>([])
  const [loading, setLoading] = useState(true)
  const [error, setError] = useState(false)
  const [attempt, setAttempt] = useState(0)

  useEffect(() => {
    let ignore = false
    fetchProducts()
      .then((page) => {
        if (!ignore) setProducts(page.results)
      })
      .catch(() => {
        if (!ignore) setError(true)
      })
      .finally(() => {
        if (!ignore) setLoading(false)
      })
    return () => {
      ignore = true
    }
  }, [attempt])

  function retry() {
    setError(false)
    setLoading(true)
    setAttempt((n) => n + 1)
  }

  if (loading) {
    return (
      <div aria-busy="true">
        <h1 className="sr-only">محصولات</h1>
        <span className="sr-only" role="status">
          در حال بارگذاری محصولات
        </span>
        <ul className="grid">
          {Array.from({ length: 6 }, (_, i) => (
            <li key={i} className="skeleton" />
          ))}
        </ul>
      </div>
    )
  }

  if (error) {
    return (
      <Status tone="error" title="دریافت محصولات ممکن نشد">
        <button type="button" className="btn btn-secondary" onClick={retry}>
          تلاش دوباره
        </button>
      </Status>
    )
  }

  if (products.length === 0) {
    return <Status tone="info" title="هنوز محصولی وجود ندارد" />
  }

  return (
    <div>
      <h1>محصولات</h1>
      <ul className="grid">
        {products.map((product) => (
          <ProductCard key={product.id} product={product} />
        ))}
      </ul>
    </div>
  )
}
