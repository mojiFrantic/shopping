import { useEffect, useState } from 'react'
import { Link, useParams } from 'react-router-dom'
import { fetchProduct, type Product } from '../api'
import { formatPrice } from '../format'

export default function ProductDetail() {
  const { slug } = useParams<{ slug: string }>()
  const [product, setProduct] = useState<Product | null>(null)
  const [failed, setFailed] = useState(false)

  useEffect(() => {
    if (!slug) return
    fetchProduct(slug)
      .then(setProduct)
      .catch(() => setFailed(true))
  }, [slug])

  if (failed) return <p>محصول پیدا نشد.</p>
  if (!product) return <p>در حال بارگذاری...</p>

  return (
    <article>
      <Link to="/">← بازگشت به فروشگاه</Link>
      <h1>{product.name}</h1>
      <p className="price">{formatPrice(product.price)}</p>
      <p>{product.description}</p>
      {product.stock === 0 ? (
        <p className="out">ناموجود</p>
      ) : (
        <p>موجودی: {product.stock}</p>
      )}
    </article>
  )
}