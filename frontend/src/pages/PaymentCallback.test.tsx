import { render, screen, waitFor } from '@testing-library/react'
import { StrictMode } from 'react'
import { MemoryRouter, Route, Routes } from 'react-router-dom'
import { beforeEach, describe, expect, it, vi } from 'vitest'
import { ApiError, confirmPayment } from '../api'
import CartProvider from '../cart/CartProvider'
import { mugInCart, seedCart } from '../test/utils'
import PaymentCallback from './PaymentCallback'

vi.mock('../api', async (importOriginal) => ({
  ...(await importOriginal<typeof import('../api')>()),
  confirmPayment: vi.fn(),
}))

const mockedConfirm = vi.mocked(confirmPayment)

beforeEach(() => {
  mockedConfirm.mockReset()
  seedCart([mugInCart(2)])
})

function renderCallback(query = '?Authority=abc&Status=OK') {
  return render(
    <StrictMode>
      <MemoryRouter initialEntries={[`/payment/callback${query}`]}>
        <CartProvider>
          <Routes>
            <Route path="/payment/callback" element={<PaymentCallback />} />
          </Routes>
        </CartProvider>
      </MemoryRouter>
    </StrictMode>,
  )
}

describe('PaymentCallback page', () => {
  it('confirms once, shows the reference and clears the cart', async () => {
    mockedConfirm.mockResolvedValue({ status: 'paid', ref_id: 'FAKE-123' })
    renderCallback()

    expect(
      await screen.findByRole('heading', { name: 'پرداخت با موفقیت انجام شد' }),
    ).toBeInTheDocument()
    expect(screen.getByText('FAKE-123')).toBeInTheDocument()
    expect(mockedConfirm).toHaveBeenCalledTimes(1)
    expect(mockedConfirm).toHaveBeenCalledWith('abc', 'OK')
    await waitFor(() => expect(localStorage.getItem('cart')).toBe('[]'))
  })

  it('keeps the cart when the payment is cancelled', async () => {
    mockedConfirm.mockResolvedValue({ status: 'cancelled', ref_id: '' })
    renderCallback('?Authority=abc&Status=NOK')

    expect(
      await screen.findByRole('heading', { name: 'پرداخت انجام نشد' }),
    ).toBeInTheDocument()
    expect(JSON.parse(localStorage.getItem('cart') ?? '[]')).toHaveLength(1)
  })

  it('explains that an already processed payment was seen before', async () => {
    mockedConfirm.mockRejectedValue(new ApiError(404, null))
    renderCallback()
    expect(
      await screen.findByRole('heading', { name: 'این پرداخت قبلاً بررسی شده است' }),
    ).toBeInTheDocument()
  })

  it('shows a retry message on other failures', async () => {
    mockedConfirm.mockRejectedValue(new ApiError(502, null))
    renderCallback()
    expect(
      await screen.findByRole('heading', { name: 'بررسی پرداخت ممکن نشد' }),
    ).toBeInTheDocument()
    expect(JSON.parse(localStorage.getItem('cart') ?? '[]')).toHaveLength(1)
  })
})
