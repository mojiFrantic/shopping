import { useEffect, useState } from 'react'
import { Link, useParams } from 'react-router-dom'
import { Check, ChevronLeft, Heart, PackageX, Share2, ShoppingCart } from 'lucide-react'
import { fetchProduct, type Product } from '../api'
import { useCart } from '../cart/useCart'
import ProductArt from '../components/ProductArt'
import RelatedProducts from '../components/RelatedProducts'
import Status from '../components/Status'
import { formatPrice } from '../format'
import { site } from '../siteConfig'
import { useToast } from '../toast/useToast'
import { useWishlist } from '../wishlist/useWishlist'

export default function ProductDetail() {
  const { slug } = useParams<{ slug: string }>()
  const { items, add } = useCart()
  const wishlist = useWishlist()
  const { notify } = useToast()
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
  const wished = wishlist.has(product.slug)

  async function share() {
    try {
      await navigator.clipboard.writeText(window.location.href)
      notify('پیوند محصول کپی شد')
    } catch {
      notify('کپی پیوند ممکن نشد')
    }
  }

  return (
    <article>
      <nav className="breadcrumb" aria-label="مسیر صفحه">
        <Link to="/">خانه</Link>
        <ChevronLeft size={14} aria-hidden="true" />
        <Link to="/products">محصولات</Link>
        <ChevronLeft size={14} aria-hidden="true" />
        <span aria-current="page">{product.name}</span>
      </nav>

      <div className="detail">
        <ProductArt
          name={product.name}
          slug={product.slug}
          image={product.image}
          alt={product.name}
          large
        />
        <div className="panel detail-panel">
          <h1>{product.name}</h1>
          <p className="price price-large">{formatPrice(product.price)}</p>
          {product.description && <p className="description">{product.description}</p>}
          {soldOut ? (
            <p className="tag tag-danger">
              <PackageX size={16} aria-hidden="true" />
              ناموجود
            </p>
          ) : (
            <p className="muted">موجودی: {product.stock.toLocaleString('fa-IR')} عدد</p>
          )}
          <div className="detail-actions">
            <button
              type="button"
              className="btn btn-primary btn-block"
              disabled={soldOut || maxedOut}
              onClick={() => {
                add({
                  slug: product.slug,
                  name: product.name,
                  price: product.price,
                  stock: product.stock,
                })
                notify(`${product.name} به سبد اضافه شد`, {
                  to: '/cart',
                  label: 'مشاهده‌ی سبد',
                })
              }}
            >
              <ShoppingCart size={18} aria-hidden="true" />
              {!soldOut && maxedOut ? 'به سقف موجودی رسیده‌اید' : 'افزودن به سبد'}
            </button>
            <button
              type="button"
              className={wished ? 'icon-btn is-active' : 'icon-btn'}
              aria-pressed={wished}
              aria-label={wished ? 'حذف از علاقه‌مندی‌ها' : 'افزودن به علاقه‌مندی‌ها'}
              onClick={() => {
                wishlist.toggle(product.slug)
                notify(wished ? 'از علاقه‌مندی‌ها حذف شد' : 'به علاقه‌مندی‌ها اضافه شد')
              }}
            >
              <Heart size={20} aria-hidden="true" fill={wished ? 'currentColor' : 'none'} />
            </button>
            <button
              type="button"
              className="icon-btn"
              aria-label="کپی پیوند محصول"
              onClick={() => void share()}
            >
              <Share2 size={20} aria-hidden="true" />
            </button>
          </div>
          <p className="muted" role="status">
            {inCart > 0 && (
              <>
                {inCart.toLocaleString('fa-IR')} عدد در سبد شماست.{' '}
                <Link to="/cart">مشاهده‌ی سبد</Link>
              </>
            )}
          </p>
          <ul className="detail-promises">
            {site.promises.map((promise) => (
              <li key={promise.title}>
                <Check size={16} aria-hidden="true" />
                {promise.title}
              </li>
            ))}
          </ul>
        </div>
      </div>

      <RelatedProducts currentSlug={product.slug} />
    </article>
  )
}
