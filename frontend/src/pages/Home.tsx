import { useEffect, useState } from 'react'
import { Link } from 'react-router-dom'
import {
  ArrowLeft,
  ClipboardList,
  CreditCard,
  Gem,
  Hand,
  Search,
  Sparkles,
} from 'lucide-react'
import { fetchProducts, type Product } from '../api'
import Ornament from '../components/Ornament'
import ProductGrid from '../components/ProductGrid'
import SkeletonGrid from '../components/SkeletonGrid'
import { site } from '../siteConfig'

const stepIcons = [Search, ClipboardList, CreditCard]
const promiseIcons = [Hand, Gem, Sparkles]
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
        <Ornament className="hero-ornament" />
        <div className="hero-inner">
          <p className="eyebrow">
            <Sparkles size={16} aria-hidden="true" />
            صنایع‌دستی و اکسسوری دست‌ساز
          </p>
          <h1>{site.tagline}</h1>
          <p className="hero-text">{site.description}</p>
          <div className="hero-actions">
            <Link to="/products" className="btn btn-primary">
              مشاهده‌ی محصولات
              <ArrowLeft size={18} aria-hidden="true" />
            </Link>
          </div>
        </div>
      </section>

      <ul className="promises">
        {site.promises.map((promise, index) => {
          const Icon = promiseIcons[index]
          return (
            <li key={promise.title}>
              <span className="promise-icon">
                <Icon size={22} aria-hidden="true" />
              </span>
              <div>
                <h3>{promise.title}</h3>
                <p>{promise.text}</p>
              </div>
            </li>
          )
        })}
      </ul>

      <section className="home-section" aria-labelledby="latest-title">
        <div className="section-head">
          <h2 id="latest-title">جدیدترین محصولات</h2>
          <Link to="/products" className="link-arrow">
            همه‌ی محصولات
            <ArrowLeft size={16} aria-hidden="true" />
          </Link>
        </div>
        {loading ? (
          <div aria-busy="true">
            <span className="sr-only" role="status">
              در حال بارگذاری محصولات
            </span>
            <SkeletonGrid count={LATEST_COUNT} />
          </div>
        ) : failed ? (
          <p className="muted">
            دریافت محصولات ممکن نشد. <Link to="/products">صفحه‌ی محصولات را باز کنید</Link>
          </p>
        ) : products.length === 0 ? (
          <p className="muted">هنوز محصولی اضافه نشده است.</p>
        ) : (
          <ProductGrid products={products} />
        )}
      </section>

      <section className="home-section" aria-labelledby="steps-title">
        <h2 id="steps-title">خرید چگونه انجام می‌شود؟</h2>
        <ol className="steps">
          {site.steps.map((step, index) => {
            const Icon = stepIcons[index]
            return (
              <li key={step.title} className="panel step">
                <span className="step-number" aria-hidden="true">
                  {(index + 1).toLocaleString('fa-IR')}
                </span>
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
        <Ornament className="cta-ornament" />
        <h2>آماده‌ی خرید هستید؟</h2>
        <Link to="/products" className="btn btn-primary">
          مشاهده‌ی محصولات
          <ArrowLeft size={18} aria-hidden="true" />
        </Link>
      </section>
    </div>
  )
}
