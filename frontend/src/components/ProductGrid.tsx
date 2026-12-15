import type { Product } from '../api'
import { useCart } from '../cart/useCart'
import { useToast } from '../toast/useToast'
import { useWishlist } from '../wishlist/useWishlist'
import ProductCard from './ProductCard'

/** A grid of cards wired to the cart, wishlist and toast messages. */
export default function ProductGrid({ products }: { products: Product[] }) {
  const { items, add } = useCart()
  const wishlist = useWishlist()
  const { notify } = useToast()

  return (
    <ul className="grid">
      {products.map((product, index) => {
        const inCart = items.find((i) => i.slug === product.slug)?.quantity ?? 0
        return (
          <ProductCard
            key={product.id}
            product={product}
            index={index}
            wished={wishlist.has(product.slug)}
            onToggleWish={() => {
              const adding = !wishlist.has(product.slug)
              wishlist.toggle(product.slug)
              notify(
                adding ? 'به علاقه‌مندی‌ها اضافه شد' : 'از علاقه‌مندی‌ها حذف شد',
                adding ? { to: '/wishlist', label: 'مشاهده' } : undefined,
              )
            }}
            maxedOut={inCart >= product.stock}
            onQuickAdd={() => {
              add({
                slug: product.slug,
                name: product.name,
                price: product.price,
                stock: product.stock,
              })
              notify(`${product.name} به سبد اضافه شد`, { to: '/cart', label: 'مشاهده‌ی سبد' })
            }}
          />
        )
      })}
    </ul>
  )
}
