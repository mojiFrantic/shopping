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

const mockedFetch = vi.mocked(fetchProducts)

beforeEach(() => {
  mockedFetch.mockReset()
})

describe('ProductList', () => {
  it('shows a loading status, then the products', async () => {
    mockedFetch.mockResolvedValue(page([mug]))
    renderWithProviders(<ProductList />)
    expect(screen.getByText('در حال بارگذاری محصولات')).toBeInTheDocument()
    expect(await screen.findByText('Mug')).toBeInTheDocument()
  })

  it('shows an empty state', async () => {
    mockedFetch.mockResolvedValue(page([]))
    renderWithProviders(<ProductList />)
    expect(
      await screen.findByRole('heading', { name: 'هنوز محصولی وجود ندارد' }),
    ).toBeInTheDocument()
  })

  it('shows an error and recovers with the retry button', async () => {
    mockedFetch.mockRejectedValueOnce(new Error('network'))
    mockedFetch.mockResolvedValueOnce(page([mug]))
    renderWithProviders(<ProductList />)

    await screen.findByRole('heading', { name: 'دریافت محصولات ممکن نشد' })
    await userEvent.click(screen.getByRole('button', { name: 'تلاش دوباره' }))

    expect(await screen.findByText('Mug')).toBeInTheDocument()
    expect(mockedFetch).toHaveBeenCalledTimes(2)
  })
})
