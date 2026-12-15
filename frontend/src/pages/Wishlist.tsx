import { useEffect, useState } from 'react'
import { Link } from 'react-router-dom'
import type { Product } from '../api'
import { loadAllProducts } from '../catalog'
import ProductGrid from '../components/ProductGrid'
import SkeletonGrid from '../components/SkeletonGrid'
import Status from '../components/Status'
import { useWishlist } from '../wishlist/useWishlist'

export default function Wishlist() {
  const { slugs } = useWishlist()
  const [products, setProducts] = useState<Product[]>([])
  const [loading, setLoading] = useState(true)
  const [failed, setFailed] = useState(false)

  useEffect(() => {
    let ignore = false
    loadAllProducts()
      .then((all) => {
        if (!ignore) setProducts(all)
      })
      .catch(() => {
        if (!ignore) setFailed(true)
      })
      .finally(() => {
        if (!ignore) setLoading(false)
      })
    return () => {
      ignore = true
    }
  }, [])

  if (slugs.length === 0) {
    return (
      <Status tone="info" title="فهرست علاقه‌مندی‌ها خالی است">
        <p>روی قلب هر محصول بزنید تا اینجا نگهداری شود.</p>
        <Link to="/products" className="btn btn-secondary">
          مشاهده‌ی محصولات
        </Link>
      </Status>
    )
  }

  if (loading) {
    return (
      <div aria-busy="true">
        <h1 className="sr-only">علاقه‌مندی‌ها</h1>
        <span className="sr-only" role="status">
          در حال بارگذاری علاقه‌مندی‌ها
        </span>
        <SkeletonGrid count={Math.min(slugs.length, 4)} />
      </div>
    )
  }

  if (failed) {
    return <Status tone="error" title="دریافت علاقه‌مندی‌ها ممکن نشد" />
  }

  // Keep the order the user saved them in; skip products that no longer exist.
  const saved = slugs
    .map((slug) => products.find((p) => p.slug === slug))
    .filter((p): p is Product => p !== undefined)

  return (
    <div>
      <header className="page-head">
        <p className="eyebrow">فهرست شما</p>
        <h1>علاقه‌مندی‌ها</h1>
      </header>
      {saved.length === 0 ? (
        <p className="muted">محصولات ذخیره‌شده‌ی شما دیگر در فروشگاه موجود نیستند.</p>
      ) : (
        <ProductGrid products={saved} />
      )}
    </div>
  )
}
