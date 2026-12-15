import { useEffect, useState } from 'react'
import { useSearchParams } from 'react-router-dom'
import { ArrowUpDown, Search, SlidersHorizontal, X } from 'lucide-react'
import type { Product } from '../api'
import {
  filterProducts,
  isSortKey,
  loadAllProducts,
  parsePrice,
  SORT_OPTIONS,
  type Filters,
} from '../catalog'
import ProductGrid from '../components/ProductGrid'
import SkeletonGrid from '../components/SkeletonGrid'
import Status from '../components/Status'

export default function ProductList() {
  const [products, setProducts] = useState<Product[]>([])
  const [loading, setLoading] = useState(true)
  const [error, setError] = useState(false)
  const [attempt, setAttempt] = useState(0)
  const [params, setParams] = useSearchParams()
  const [showPrice, setShowPrice] = useState(
    () => params.has('min') || params.has('max'),
  )

  useEffect(() => {
    let ignore = false
    loadAllProducts()
      .then((all) => {
        if (!ignore) setProducts(all)
      })
      .catch(() => {
        if (!ignore) setError(true)
      })
      .finally(() => {
        if (!ignore) setLoading(false)
      })
    return () => {
      ignore = true
    }
  }, [attempt])

  function retry() {
    setError(false)
    setLoading(true)
    setAttempt((n) => n + 1)
  }

  // Filters live in the URL so a filtered list can be shared or bookmarked.
  const sortParam = params.get('sort')
  const minText = params.get('min') ?? ''
  const maxText = params.get('max') ?? ''
  const filters: Filters = {
    q: params.get('q') ?? '',
    sort: isSortKey(sortParam) ? sortParam : 'newest',
    available: params.get('available') === '1',
    min: parsePrice(minText),
    max: parsePrice(maxText),
  }
  const hasFilters =
    filters.q !== '' ||
    filters.available ||
    minText !== '' ||
    maxText !== '' ||
    filters.sort !== 'newest'

  function update(changes: Record<string, string | null>) {
    const next = new URLSearchParams(params)
    for (const [key, value] of Object.entries(changes)) {
      if (value === null || value === '') next.delete(key)
      else next.set(key, value)
    }
    setParams(next, { replace: true })
  }

  if (loading) {
    return (
      <div aria-busy="true">
        <h1 className="sr-only">محصولات</h1>
        <span className="sr-only" role="status">
          در حال بارگذاری محصولات
        </span>
        <SkeletonGrid count={6} />
      </div>
    )
  }

  if (error) {
    return (
      <Status tone="error" title="دریافت محصولات ممکن نشد">
        <button type="button" className="btn btn-secondary" onClick={retry}>
          تلاش دوباره
        </button>
      </Status>
    )
  }

  if (products.length === 0) {
    return <Status tone="info" title="هنوز محصولی وجود ندارد" />
  }

  const visible = filterProducts(products, filters)

  return (
    <div>
      <header className="page-head">
        <p className="eyebrow">مجموعه</p>
        <h1>محصولات</h1>
      </header>

      <div className="toolbar" role="search">
        <label className="search">
          <Search size={18} aria-hidden="true" />
          <input
            type="search"
            placeholder="جستجوی محصول…"
            aria-label="جستجوی محصول"
            value={filters.q}
            onChange={(e) => update({ q: e.target.value })}
          />
        </label>
        <label className="select">
          <ArrowUpDown size={18} aria-hidden="true" />
          <span className="sr-only">مرتب‌سازی</span>
          <select
            value={filters.sort}
            onChange={(e) => update({ sort: e.target.value === 'newest' ? null : e.target.value })}
          >
            {SORT_OPTIONS.map((option) => (
              <option key={option.value} value={option.value}>
                {option.label}
              </option>
            ))}
          </select>
        </label>
        <button
          type="button"
          className="chip"
          aria-pressed={filters.available}
          onClick={() => update({ available: filters.available ? null : '1' })}
        >
          فقط کالاهای موجود
        </button>
        <button
          type="button"
          className="chip"
          aria-expanded={showPrice}
          aria-controls="price-filter"
          onClick={() => setShowPrice((open) => !open)}
        >
          <SlidersHorizontal size={16} aria-hidden="true" />
          محدوده‌ی قیمت
        </button>
      </div>

      {showPrice && (
        <div className="price-filter" id="price-filter">
          <label className="field">
            از (تومان)
            <input
              inputMode="numeric"
              dir="ltr"
              placeholder="۰"
              value={minText}
              onChange={(e) => update({ min: e.target.value })}
            />
          </label>
          <label className="field">
            تا (تومان)
            <input
              inputMode="numeric"
              dir="ltr"
              placeholder="بدون سقف"
              value={maxText}
              onChange={(e) => update({ max: e.target.value })}
            />
          </label>
        </div>
      )}

      <div className="result-bar">
        <p className="muted" role="status">
          {visible.length.toLocaleString('fa-IR')} محصول
        </p>
        {hasFilters && (
          <button
            type="button"
            className="btn btn-ghost"
            onClick={() => {
              setParams({}, { replace: true })
              setShowPrice(false)
            }}
          >
            <X size={16} aria-hidden="true" />
            پاک کردن فیلترها
          </button>
        )}
      </div>

      {visible.length === 0 ? (
        <div className="panel empty-results">
          <h2>محصولی با این فیلترها پیدا نشد</h2>
          <p className="muted">عبارت جستجو یا محدوده‌ی قیمت را تغییر دهید.</p>
        </div>
      ) : (
        <ProductGrid products={visible} />
      )}
    </div>
  )
}
