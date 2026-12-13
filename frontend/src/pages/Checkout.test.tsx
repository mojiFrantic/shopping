import { screen, waitFor } from '@testing-library/react'
import userEvent from '@testing-library/user-event'
import { Route, Routes } from 'react-router-dom'
import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest'
import { ApiError, createOrder, startPayment } from '../api'
import { mugInCart, renderWithProviders, seedCart } from '../test/utils'
import Checkout from './Checkout'

vi.mock('../api', async (importOriginal) => ({
  ...(await importOriginal<typeof import('../api')>()),
  createOrder: vi.fn(),
  startPayment: vi.fn(),
}))

const mockedCreateOrder = vi.mocked(createOrder)
const mockedStartPayment = vi.mocked(startPayment)

beforeEach(() => {
  mockedCreateOrder.mockReset()
  mockedStartPayment.mockReset()
  vi.stubGlobal('location', { href: '' })
})

afterEach(() => {
  vi.unstubAllGlobals()
})

function renderCheckout() {
  return renderWithProviders(
    <Routes>
      <Route path="/checkout" element={<Checkout />} />
      <Route path="/cart" element={<p>cart page</p>} />
    </Routes>,
    '/checkout',
  )
}

async function fillForm() {
  await userEvent.type(screen.getByLabelText('نام و نام خانوادگی'), 'Ali')
  await userEvent.type(screen.getByLabelText('ایمیل'), 'ali@example.com')
  await userEvent.type(screen.getByLabelText('آدرس'), 'Tehran')
}

describe('Checkout page', () => {
  it('redirects to the cart when it is empty', () => {
    renderCheckout()
    expect(screen.getByText('cart page')).toBeInTheDocument()
  })

  it('creates the order from slugs and quantities only, then starts payment', async () => {
    seedCart([mugInCart(2)])
    mockedCreateOrder.mockResolvedValue({ id: 7, status: 'pending', total: '20000' })
    mockedStartPayment.mockResolvedValue({ payment_url: '/api/fake-gateway/abc/' })
    renderCheckout()

    await fillForm()
    await userEvent.click(screen.getByRole('button', { name: 'پرداخت' }))

    await waitFor(() => expect(mockedStartPayment).toHaveBeenCalledWith(7))
    expect(mockedCreateOrder).toHaveBeenCalledWith({
      full_name: 'Ali',
      email: 'ali@example.com',
      address: 'Tehran',
      items: [{ product: 'mug', quantity: 2 }],
    })
    expect(window.location.href).toBe('/api/fake-gateway/abc/')
  })

  it('shows server errors and lets the user try again', async () => {
    seedCart([mugInCart(2)])
    mockedCreateOrder.mockRejectedValue(
      new ApiError(400, { items: ['Not enough stock for mug.'] }),
    )
    renderCheckout()

    await fillForm()
    await userEvent.click(screen.getByRole('button', { name: 'پرداخت' }))

    expect(await screen.findByRole('alert')).toHaveTextContent(
      'Not enough stock for mug.',
    )
    expect(screen.getByRole('button', { name: 'پرداخت' })).toBeEnabled()
    expect(mockedStartPayment).not.toHaveBeenCalled()
  })
})
