import { screen } from '@testing-library/react'
import userEvent from '@testing-library/user-event'
import { beforeEach, describe, expect, it, vi } from 'vitest'
import { fetchProducts } from '../api'
import { mug, page, renderWithProviders } from '../test/utils'
import ProductList from './ProductList'

vi.mock('../api', async (importOriginal) => ({
  ...(await importOriginal<typeof import('../api')>()),
  fetchProducts: vi.fn(),
}))

const vase = { ...mug, id: 2, slug: 'vase', name: 'Vase', price: '50000', stock: 0 }
const lamp = { ...mug, id: 3, slug: 'lamp', name: 'Lamp', price: '30000', stock: 4 }

beforeEach(() => {
  vi.mocked(fetchProducts).mockReset()
  vi.mocked(fetchProducts).mockResolvedValue(page([mug, vase, lamp]))
})

describe('ProductList search and filters', () => {
  it('narrows the list while typing and shows the count', async () => {
    renderWithProviders(<ProductList />)
    await screen.findByText('Mug')

    await userEvent.type(screen.getByRole('searchbox', { name: 'جستجوی محصول' }), 'lam')

    expect(screen.getByText('Lamp')).toBeInTheDocument()
    expect(screen.queryByText('Mug')).not.toBeInTheDocument()
    expect(screen.getByText('۱ محصول')).toBeInTheDocument()
  })

  it('hides sold-out products with the availability filter', async () => {
    renderWithProviders(<ProductList />)
    await screen.findByText('Vase')

    await userEvent.click(screen.getByRole('button', { name: 'فقط کالاهای موجود' }))

    expect(screen.queryByText('Vase')).not.toBeInTheDocument()
    expect(screen.getByText('Mug')).toBeInTheDocument()
  })

  it('shows an empty message and lets the user clear the filters', async () => {
    renderWithProviders(<ProductList />, '/products?q=zzz')
    expect(
      await screen.findByRole('heading', { name: 'محصولی با این فیلترها پیدا نشد' }),
    ).toBeInTheDocument()

    await userEvent.click(screen.getByRole('button', { name: 'پاک کردن فیلترها' }))

    expect(await screen.findByText('Mug')).toBeInTheDocument()
  })

  it('sorts by price when asked', async () => {
    renderWithProviders(<ProductList />, '/products?sort=price-asc')
    await screen.findByText('Mug')
    const titles = screen.getAllByRole('heading', { level: 2 }).map((h) => h.textContent)
    expect(titles).toEqual(['Mug', 'Lamp', 'Vase'])
  })
})
