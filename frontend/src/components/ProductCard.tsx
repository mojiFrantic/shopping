import { Link } from 'react-router-dom'
import { PackageX } from 'lucide-react'
import type { Product } from '../api'
import { formatPrice } from '../format'

export default function ProductCard({ product }: { product: Product }) {
  const soldOut = product.stock === 0
  const lowStock = product.stock > 0 && product.stock <= 3

  return (
    <li>
      <Link to={`/products/${product.slug}`} className="card">
        <div className="thumb" aria-hidden="true">
          {product.name.trim().charAt(0)}
        </div>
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
    </li>
  )
}
