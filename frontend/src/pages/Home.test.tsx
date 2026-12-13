import { screen } from '@testing-library/react'
import { beforeEach, describe, expect, it, vi } from 'vitest'
import { fetchProducts } from '../api'
import { mug, page, renderWithProviders } from '../test/utils'
import Home from './Home'

vi.mock('../api', async (importOriginal) => ({
  ...(await importOriginal<typeof import('../api')>()),
  fetchProducts: vi.fn(),
}))

const mockedFetch = vi.mocked(fetchProducts)

beforeEach(() => {
  mockedFetch.mockReset()
})

describe('Home', () => {
  it('shows only the four newest products', async () => {
    const products = Array.from({ length: 6 }, (_, i) => ({
      ...mug,
      id: i + 1,
      slug: `p-${i + 1}`,
      name: `Product ${i + 1}`,
    }))
    mockedFetch.mockResolvedValue(page(products))
    renderWithProviders(<Home />)

    const cards = await screen.findAllByRole('heading', { name: /^Product / })
    expect(cards.map((c) => c.textContent)).toEqual([
      'Product 1',
      'Product 2',
      'Product 3',
      'Product 4',
    ])
  })

  it('still renders the page when products fail to load', async () => {
    mockedFetch.mockRejectedValue(new Error('network'))
    renderWithProviders(<Home />)
    expect(await screen.findByText(/دریافت محصولات ممکن نشد/)).toBeInTheDocument()
    expect(
      screen.getByRole('heading', { name: 'خرید چگونه انجام می‌شود؟' }),
    ).toBeInTheDocument()
  })

  it('shows a hint when there are no products', async () => {
    mockedFetch.mockResolvedValue(page([]))
    renderWithProviders(<Home />)
    expect(await screen.findByText('هنوز محصولی اضافه نشده است.')).toBeInTheDocument()
  })
})
