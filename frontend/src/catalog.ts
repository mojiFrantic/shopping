import { fetchProducts, fetchProductsPage, type Product } from './api'

const MAX_PAGES = 25

/**
 * Loads every active product. The API is paginated (20 per page), and search,
 * sorting and filtering run in the browser, so we need the whole catalog.
 * Calls `fetchProducts()` once; extra pages are only requested when `next` is set.
 */
export async function loadAllProducts(): Promise<Product[]> {
  const first = await fetchProducts()
  const all = [...first.results]
  let next = first.next
  let pageNumber = 2
  while (next && pageNumber <= MAX_PAGES) {
    const page = await fetchProductsPage(pageNumber)
    all.push(...page.results)
    next = page.next
    pageNumber += 1
  }
  return all
}

export type SortKey = 'newest' | 'price-asc' | 'price-desc' | 'name'

export const SORT_OPTIONS: { value: SortKey; label: string }[] = [
  { value: 'newest', label: 'جدیدترین' },
  { value: 'price-asc', label: 'ارزان‌ترین' },
  { value: 'price-desc', label: 'گران‌ترین' },
  { value: 'name', label: 'بر اساس نام' },
]

export interface Filters {
  q: string
  sort: SortKey
  available: boolean
  min: number | null
  max: number | null
}

const PERSIAN_DIGITS = '۰۱۲۳۴۵۶۷۸۹'
const ARABIC_DIGITS = '٠١٢٣٤٥٦٧٨٩'

/** Converts Persian/Arabic digits to Latin ones. */
export function toLatinDigits(value: string): string {
  return value.replace(/[۰-۹٠-٩]/g, (ch) => {
    const index = PERSIAN_DIGITS.indexOf(ch)
    return String(index >= 0 ? index : ARABIC_DIGITS.indexOf(ch))
  })
}

/** Lower-cases and unifies Arabic/Persian letter variants so searches match. */
export function normalizeText(value: string): string {
  return toLatinDigits(value)
    .toLowerCase()
    .replace(/ي/g, 'ی')
    .replace(/ك/g, 'ک')
    .replace(/[\u064B-\u065F\u0670\u200c\u200d]/g, '')
    .replace(/\s+/g, ' ')
    .trim()
}

/** Parses a price typed by the user ("۱٬۲۰۰٬۰۰۰", "1,200,000"); null when empty or invalid. */
export function parsePrice(text: string): number | null {
  const cleaned = toLatinDigits(text).replace(/[,٬،\s]/g, '')
  if (cleaned === '') return null
  const number = Number(cleaned)
  return Number.isFinite(number) && number >= 0 ? number : null
}

export const isSortKey = (value: string | null): value is SortKey =>
  SORT_OPTIONS.some((option) => option.value === value)

export function filterProducts(products: Product[], filters: Filters): Product[] {
  const query = normalizeText(filters.q)
  const result = products.filter((product) => {
    const price = Number(product.price)
    if (filters.available && product.stock === 0) return false
    if (filters.min !== null && price < filters.min) return false
    if (filters.max !== null && price > filters.max) return false
    if (query === '') return true
    const haystack = normalizeText(`${product.name} ${product.description}`)
    return query.split(' ').every((word) => haystack.includes(word))
  })

  switch (filters.sort) {
    case 'price-asc':
      return [...result].sort((a, b) => Number(a.price) - Number(b.price))
    case 'price-desc':
      return [...result].sort((a, b) => Number(b.price) - Number(a.price))
    case 'name':
      return [...result].sort((a, b) => a.name.localeCompare(b.name, 'fa'))
    default:
      return result // the API already returns newest first
  }
}
