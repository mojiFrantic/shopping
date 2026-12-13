import { screen } from '@testing-library/react'
import userEvent from '@testing-library/user-event'
import { Route, Routes } from 'react-router-dom'
import { beforeEach, describe, expect, it, vi } from 'vitest'
import { fetchProduct } from '../api'
import { mug, renderWithProviders } from '../test/utils'
import ProductDetail from './ProductDetail'

vi.mock('../api', async (importOriginal) => ({
  ...(await importOriginal<typeof import('../api')>()),
  fetchProduct: vi.fn(),
}))

const mockedFetch = vi.mocked(fetchProduct)

beforeEach(() => {
  mockedFetch.mockReset()
})

function renderDetail() {
  return renderWithProviders(
    <Routes>
      <Route path="/products/:slug" element={<ProductDetail />} />
    </Routes>,
    '/products/mug',
  )
}

describe('ProductDetail', () => {
  it('shows the product', async () => {
    mockedFetch.mockResolvedValue(mug)
    renderDetail()
    expect(await screen.findByRole('heading', { name: 'Mug' })).toBeInTheDocument()
    expect(screen.getByText('A sturdy mug')).toBeInTheDocument()
    expect(mockedFetch).toHaveBeenCalledWith('mug')
  })

  it('adds to the cart and announces it', async () => {
    mockedFetch.mockResolvedValue(mug)
    renderDetail()
    await userEvent.click(await screen.findByRole('button', { name: /افزودن به سبد/ }))
    expect(screen.getByText(/۱ عدد در سبد شماست/)).toBeInTheDocument()
  })

  it('stops adding once the stock limit is reached', async () => {
    mockedFetch.mockResolvedValue({ ...mug, stock: 1 })
    renderDetail()
    const button = await screen.findByRole('button', { name: /افزودن به سبد/ })
    await userEvent.click(button)
    expect(
      screen.getByRole('button', { name: /به سقف موجودی رسیده‌اید/ }),
    ).toBeDisabled()
  })

  it('disables the button when sold out', async () => {
    mockedFetch.mockResolvedValue({ ...mug, stock: 0 })
    renderDetail()
    expect(await screen.findByRole('button', { name: /افزودن به سبد/ })).toBeDisabled()
    expect(screen.getAllByText('ناموجود').length).toBeGreaterThan(0)
  })

  it('shows a not-found state', async () => {
    mockedFetch.mockRejectedValue(new Error('404'))
    renderDetail()
    expect(
      await screen.findByRole('heading', { name: 'محصول پیدا نشد' }),
    ).toBeInTheDocument()
  })
})
