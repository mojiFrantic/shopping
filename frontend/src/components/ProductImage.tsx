import { useState } from 'react'
import type { Product } from '../api'

interface ProductImageProps {
  product: Product
  large?: boolean
  /** Give the picture a text alternative (use where the name is not shown next to it). */
  describe?: boolean
}

export default function ProductImage({
  product,
  large = false,
  describe = false,
}: ProductImageProps) {
  const [failedSrc, setFailedSrc] = useState<string | null>(null)
  const className = large ? 'thumb thumb-large' : 'thumb'

  if (!product.image || failedSrc === product.image) {
    return (
      <div className={className} aria-hidden="true">
        {product.name.trim().charAt(0)}
      </div>
    )
  }

  return (
    <div className={className}>
      <img
        src={product.image}
        alt={describe ? product.name : ''}
        loading="lazy"
        onError={() => setFailedSrc(product.image)}
      />
    </div>
  )
}
