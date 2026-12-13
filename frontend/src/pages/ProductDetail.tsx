import { useEffect, useState } from 'react'
import { Link, useParams } from 'react-router-dom'
import { ArrowRight, PackageX, ShoppingCart } from 'lucide-react'
import { fetchProduct, type Product } from '../api'
import { useCart } from '../cart/useCart'
import Status from '../components/Status'
import { formatPrice } from '../format'

export default function ProductDetail() {
  const { slug } = useParams<{ slug: string }>()
  const { items, add } = useCart()
  const [product, setProduct] = useState<Product | null>(null)
  const [failed, setFailed] = useState(false)

  useEffect(() => {
    if (!slug) return
    let ignore = false
    fetchProduct(slug)
      .then((data) => {
        if (!ignore) setProduct(data)
      })
      .catch(() => {
        if (!ignore) setFailed(true)
      })
    return () => {
      ignore = true
    }
  }, [slug])

  if (failed) {
    return (
      <Status tone="error" title="محصول پیدا نشد">
        <Link to="/products" className="btn btn-secondary">
          بازگشت به محصولات
        </Link>
      </Status>
    )
  }

  if (!product) {
    return (
      <div aria-busy="true">
        <span className="sr-only" role="status">
          در حال بارگذاری محصول
        </span>
        <div className="skeleton skeleton-detail" />
      </div>
    )
  }

  const inCart = items.find((i) => i.slug === product.slug)?.quantity ?? 0
  const soldOut = product.stock === 0
  const maxedOut = inCart >= product.stock

  return (
    <article>
      <Link to="/products" className="back">
        <ArrowRight size={18} aria-hidden="true" />
        بازگشت به محصولات
      </Link>
      <div className="detail">
        <div className="thumb thumb-large" aria-hidden="true">
          {product.name.trim().charAt(0)}
        </div>
        <div className="panel">
          <h1>{product.name}</h1>
          <p className="price price-large">{formatPrice(product.price)}</p>
          {product.description && <p>{product.description}</p>}
          {soldOut ? (
            <p className="tag tag-danger">
              <PackageX size={16} aria-hidden="true" />
              ناموجود
            </p>
          ) : (
            <p className="muted">
              موجودی: {product.stock.toLocaleString('fa-IR')} عدد
            </p>
          )}
          <button
            type="button"
            className="btn btn-primary btn-block"
            disabled={soldOut || maxedOut}
            onClick={() =>
              add({
                slug: product.slug,
                name: product.name,
                price: product.price,
                stock: product.stock,
              })
            }
          >
            <ShoppingCart size={18} aria-hidden="true" />
            {!soldOut && maxedOut ? 'به سقف موجودی رسیده‌اید' : 'افزودن به سبد'}
          </button>
          <p className="muted" role="status">
            {inCart > 0 && (
              <>
                {inCart.toLocaleString('fa-IR')} عدد در سبد شماست.{' '}
                <Link to="/cart">مشاهده‌ی سبد</Link>
              </>
            )}
          </p>
        </div>
      </div>
    </article>
  )
}
