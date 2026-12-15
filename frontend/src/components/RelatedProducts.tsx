import { useEffect, useState } from 'react'
import { fetchProducts, type Product } from '../api'
import ProductGrid from './ProductGrid'

const RELATED_COUNT = 4

/** "You may also like": the newest other products. Fails silently. */
export default function RelatedProducts({ currentSlug }: { currentSlug: string }) {
  const [products, setProducts] = useState<Product[]>([])

  useEffect(() => {
    let ignore = false
    fetchProducts()
      .then((page) => {
        if (ignore) return
        setProducts(page.results.filter((p) => p.slug !== currentSlug).slice(0, RELATED_COUNT))
      })
      .catch(() => {
        // related products are optional; the page works without them
      })
    return () => {
      ignore = true
    }
  }, [currentSlug])

  if (products.length === 0) return null

  return (
    <section className="home-section" aria-labelledby="related-title">
      <div className="section-head">
        <h2 id="related-title">شاید این‌ها را هم بپسندید</h2>
      </div>
      <ProductGrid products={products} />
    </section>
  )
}
