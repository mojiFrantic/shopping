import { useEffect, useState } from 'react'
import { Link } from 'react-router-dom'
import { fetchProducts, type Product } from '../api'
import { formatPrice } from '../format'

export default function ProductList() {
  const [products, setProducts] = useState<Product[]>([])
  const [loading, setLoading] = useState(true)
  const [error, setError] = useState(false)

  useEffect(() => {
    fetchProducts()
      .then((page) => setProducts(page.results))
      .catch(() => setError(true))
      .finally(() => setLoading(false))
  }, [])

  if (loading) return <p>در حال بارگذاری...</p>
  if (error) return <p>خطا در دریافت محصولات.</p>
  if (products.length === 0) return <p>محصولی وجود ندارد.</p>

  return (
    <div className="grid">
      {products.map((p) => (
        <Link key={p.id} to={`/products/${p.slug}`} className="card">
          <h2>{p.name}</h2>
          <p className="price">{formatPrice(p.price)}</p>
          {p.stock === 0 && <p className="out">ناموجود</p>}
        </Link>
      ))}
    </div>
  )
}