import { Link } from 'react-router-dom'
import { Heart, PackageX, Plus } from 'lucide-react'
import type { Product } from '../api'
import { formatPrice } from '../format'
import ProductArt from './ProductArt'

interface ProductCardProps {
  product: Product
  /** Position in the grid; only used to stagger the entrance animation. */
  index?: number
  wished?: boolean
  onToggleWish?: () => void
  onQuickAdd?: () => void
  /** True when the cart already holds as many as are in stock. */
  maxedOut?: boolean
}

export default function ProductCard({
  product,
  index = 0,
  wished = false,
  onToggleWish,
  onQuickAdd,
  maxedOut = false,
}: ProductCardProps) {
  const soldOut = product.stock === 0
  const lowStock = product.stock > 0 && product.stock <= 3

  return (
    <li className="card-item" style={{ animationDelay: `${Math.min(index, 12) * 45}ms` }}>
      <Link to={`/products/${product.slug}`} className="card">
        <ProductArt name={product.name} slug={product.slug} image={product.image} />
        <div className="card-body">
          <h2 className="card-title">{product.name}</h2>
          <p className="price">{formatPrice(product.price)}</p>
          {soldOut && (
            <p className="tag tag-danger">
              <PackageX size={16} aria-hidden="true" />
              ناموجود
            </p>
          )}
          {lowStock && (
            <p className="tag tag-warn">
              تنها {product.stock.toLocaleString('fa-IR')} عدد باقی مانده
            </p>
          )}
        </div>
      </Link>
      {onToggleWish && (
        <button
          type="button"
          className={wished ? 'icon-btn card-wish is-active' : 'icon-btn card-wish'}
          aria-pressed={wished}
          aria-label={
            wished
              ? `حذف ${product.name} از علاقه‌مندی‌ها`
              : `افزودن ${product.name} به علاقه‌مندی‌ها`
          }
          onClick={onToggleWish}
        >
          <Heart size={18} aria-hidden="true" fill={wished ? 'currentColor' : 'none'} />
        </button>
      )}
      {onQuickAdd && !soldOut && (
        <button
          type="button"
          className="icon-btn card-add"
          disabled={maxedOut}
          aria-label={
            maxedOut
              ? `${product.name} به سقف موجودی رسیده است`
              : `افزودن ${product.name} به سبد`
          }
          onClick={onQuickAdd}
        >
          <Plus size={18} aria-hidden="true" />
        </button>
      )}
    </li>
  )
}
