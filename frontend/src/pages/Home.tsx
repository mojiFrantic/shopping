import { useEffect, useState } from 'react'
import { Link } from 'react-router-dom'
import { ArrowLeft, ClipboardList, CreditCard, Search } from 'lucide-react'
import { fetchProducts, type Product } from '../api'
import ProductCard from '../components/ProductCard'
import { site } from '../siteConfig'

const stepIcons = [Search, ClipboardList, CreditCard]
const LATEST_COUNT = 4

export default function Home() {
  const [products, setProducts] = useState<Product[]>([])
  const [loading, setLoading] = useState(true)
  const [failed, setFailed] = useState(false)

  useEffect(() => {
    let ignore = false
    fetchProducts()
      .then((page) => {
        if (!ignore) setProducts(page.results.slice(0, LATEST_COUNT))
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

  return (
    <div>
      <section className="hero">
        <h1>{site.tagline}</h1>
        <p className="hero-text">{site.description}</p>
        <Link to="/products" className="btn btn-primary">
          مشاهده‌ی محصولات
          <ArrowLeft size={18} aria-hidden="true" />
        </Link>
      </section>

      <section className="home-section" aria-labelledby="latest-title">
        <div className="section-head">
          <h2 id="latest-title">جدیدترین محصولات</h2>
          <Link to="/products">همه‌ی محصولات</Link>
        </div>
        {loading ? (
          <div aria-busy="true">
            <span className="sr-only" role="status">
              در حال بارگذاری محصولات
            </span>
            <ul className="grid">
              {Array.from({ length: LATEST_COUNT }, (_, i) => (
                <li key={i} className="skeleton" />
              ))}
            </ul>
          </div>
        ) : failed ? (
          <p className="muted">
           دریافت محصولات ممکن نشد. <Link to="/products">صفحه‌ی محصولات را باز کنید</Link>
          </p>
        ) : products.length === 0 ? (
          <p className="muted">هنوز محصولی اضافه نشده است.</p>
        ) : (
          <ul className="grid">
            {products.map((product) => (
              <ProductCard key={product.id} product={product} />
            ))}
          </ul>
        )}
      </section>

      <section className="home-section" aria-labelledby="steps-title">
        <h2 id="steps-title">خرید چگونه انجام می‌شود؟</h2>
        <ol className="steps">
          {site.steps.map((step, index) => {
            const Icon = stepIcons[index]
            return (
              <li key={step.title} className="panel step">
                <span className="step-icon">
                  <Icon size={22} aria-hidden="true" />
                </span>
                <h3>{step.title}</h3>
                <p>{step.text}</p>
              </li>
            )
          })}
        </ol>
      </section>

      <section className="panel cta">
        <h2>آماده‌ی خرید هستید؟</h2>
        <Link to="/products" className="btn btn-primary">
          مشاهده‌ی محصولات
          <ArrowLeft size={18} aria-hidden="true" />
        </Link>
      </section>
    </div>
  )
}
