import { beforeEach, describe, expect, it, vi } from 'vitest'
import { fetchProducts, fetchProductsPage, type Product } from './api'
import { filterProducts, loadAllProducts, parsePrice, type Filters } from './catalog'

vi.mock('./api', async (importOriginal) => ({
  ...(await importOriginal<typeof import('./api')>()),
  fetchProducts: vi.fn(),
  fetchProductsPage: vi.fn(),
}))

const make = (id: number, name: string, price: string, stock = 5, description = ''): Product => ({
  id,
  name,
  slug: `p-${id}`,
  description,
  price,
  stock,
  image: null,
})

const vase = make(1, 'گلدان سفالی', '900000', 5, 'ساخته‌شده با دست')
const ring = make(2, 'انگشتر نقره', '2500000', 0)
const bowl = make(3, 'کاسه‌ی مسی', '400000', 2)
const all = [vase, ring, bowl]

const base: Filters = { q: '', sort: 'newest', available: false, min: null, max: null }
const names = (list: Product[]) => list.map((p) => p.name)

describe('filterProducts', () => {
  it('keeps the API order for "newest"', () => {
    expect(filterProducts(all, base)).toEqual(all)
  })

  it('searches name and description, ignoring Arabic letter variants and digits', () => {
    expect(names(filterProducts(all, { ...base, q: 'گلدان' }))).toEqual(['گلدان سفالی'])
    expect(names(filterProducts(all, { ...base, q: 'دست' }))).toEqual(['گلدان سفالی'])
    expect(names(filterProducts(all, { ...base, q: 'كاسه' }))).toEqual(['کاسه‌ی مسی'])
    expect(filterProducts(all, { ...base, q: 'چیزی که نیست' })).toEqual([])
  })

  it('filters by availability and price range', () => {
    expect(names(filterProducts(all, { ...base, available: true }))).toEqual([
      'گلدان سفالی',
      'کاسه‌ی مسی',
    ])
    expect(names(filterProducts(all, { ...base, min: 500000, max: 1000000 }))).toEqual([
      'گلدان سفالی',
    ])
  })

  it('sorts by price and does not mutate the input', () => {
    expect(names(filterProducts(all, { ...base, sort: 'price-asc' }))).toEqual([
      'کاسه‌ی مسی',
      'گلدان سفالی',
      'انگشتر نقره',
    ])
    expect(names(filterProducts(all, { ...base, sort: 'price-desc' }))[0]).toBe('انگشتر نقره')
    expect(all).toEqual([vase, ring, bowl])
  })
})

describe('parsePrice', () => {
  it('reads Persian digits and thousands separators', () => {
    expect(parsePrice('۱٬۲۰۰٬۰۰۰')).toBe(1200000)
    expect(parsePrice('1,200,000')).toBe(1200000)
  })

  it('returns null for empty or invalid text', () => {
    expect(parsePrice('')).toBeNull()
    expect(parsePrice('abc')).toBeNull()
  })
})

describe('loadAllProducts', () => {
  beforeEach(() => {
    vi.mocked(fetchProducts).mockReset()
    vi.mocked(fetchProductsPage).mockReset()
  })

  it('requests only one page when there is no next page', async () => {
    vi.mocked(fetchProducts).mockResolvedValue({ count: 1, next: null, previous: null, results: [vase] })
    await expect(loadAllProducts()).resolves.toEqual([vase])
    expect(fetchProductsPage).not.toHaveBeenCalled()
  })

  it('follows the pagination until the last page', async () => {
    vi.mocked(fetchProducts).mockResolvedValue({ count: 3, next: 'x?page=2', previous: null, results: [vase] })
    vi.mocked(fetchProductsPage)
      .mockResolvedValueOnce({ count: 3, next: 'x?page=3', previous: null, results: [ring] })
      .mockResolvedValueOnce({ count: 3, next: null, previous: null, results: [bowl] })
    await expect(loadAllProducts()).resolves.toEqual([vase, ring, bowl])
    expect(fetchProductsPage).toHaveBeenNthCalledWith(1, 2)
    expect(fetchProductsPage).toHaveBeenNthCalledWith(2, 3)
  })
})
