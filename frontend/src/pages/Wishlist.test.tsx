import { screen } from '@testing-library/react'
import userEvent from '@testing-library/user-event'
import { Route, Routes } from 'react-router-dom'
import { render } from '@testing-library/react'
import { MemoryRouter } from 'react-router-dom'
import { beforeEach, describe, expect, it, vi } from 'vitest'
import { fetchProducts } from '../api'
import CartProvider from '../cart/CartProvider'
import { mug, page } from '../test/utils'
import WishlistProvider from '../wishlist/WishlistProvider'
import Wishlist from './Wishlist'

vi.mock('../api', async (importOriginal) => ({
  ...(await importOriginal<typeof import('../api')>()),
  fetchProducts: vi.fn(),
}))

const lamp = { ...mug, id: 2, slug: 'lamp', name: 'Lamp' }

function renderWishlist() {
  return render(
    <MemoryRouter initialEntries={['/wishlist']}>
      <CartProvider>
        <WishlistProvider>
          <Routes>
            <Route path="/wishlist" element={<Wishlist />} />
          </Routes>
        </WishlistProvider>
      </CartProvider>
    </MemoryRouter>,
  )
}

beforeEach(() => {
  vi.mocked(fetchProducts).mockReset()
  vi.mocked(fetchProducts).mockResolvedValue(page([mug, lamp]))
})

describe('Wishlist page', () => {
  it('shows an empty state', () => {
    renderWishlist()
    expect(
      screen.getByRole('heading', { name: 'فهرست علاقه‌مندی‌ها خالی است' }),
    ).toBeInTheDocument()
  })

  it('shows only the saved products and removes one when un-hearted', async () => {
    localStorage.setItem('wishlist', JSON.stringify(['lamp']))
    renderWishlist()

    expect(await screen.findByText('Lamp')).toBeInTheDocument()
    expect(screen.queryByText('Mug')).not.toBeInTheDocument()

    await userEvent.click(screen.getByRole('button', { name: 'حذف Lamp از علاقه‌مندی‌ها' }))

    expect(
      await screen.findByRole('heading', { name: 'فهرست علاقه‌مندی‌ها خالی است' }),
    ).toBeInTheDocument()
    expect(JSON.parse(localStorage.getItem('wishlist') ?? 'null')).toEqual([])
  })
})
