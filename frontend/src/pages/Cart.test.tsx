import { screen } from '@testing-library/react'
import userEvent from '@testing-library/user-event'
import { describe, expect, it } from 'vitest'
import { formatPrice } from '../format'
import { mugInCart, renderWithProviders, seedCart } from '../test/utils'
import Cart from './Cart'

describe('Cart page', () => {
  it('shows an empty state', () => {
    renderWithProviders(<Cart />)
    expect(screen.getByRole('heading', { name: 'سبد خرید خالی است' })).toBeInTheDocument()
  })

  it('shows items and the total', () => {
    seedCart([mugInCart(3)])
    renderWithProviders(<Cart />)
    expect(screen.getByRole('link', { name: 'Mug' })).toHaveAttribute('href', '/products/mug')
    expect(screen.getByText(formatPrice('30000'))).toBeInTheDocument()
  })

  it('changes quantity within limits and updates the total', async () => {
    seedCart([mugInCart(3, 3)])
    renderWithProviders(<Cart />)

    expect(screen.getByRole('button', { name: 'زیاد کردن تعداد Mug' })).toBeDisabled()
    await userEvent.click(screen.getByRole('button', { name: 'کم کردن تعداد Mug' }))
    expect(screen.getByText(formatPrice('20000'))).toBeInTheDocument()
    expect(screen.getByRole('button', { name: 'زیاد کردن تعداد Mug' })).toBeEnabled()
  })

  it('does not go below one', () => {
    seedCart([mugInCart(1)])
    renderWithProviders(<Cart />)
    expect(screen.getByRole('button', { name: 'کم کردن تعداد Mug' })).toBeDisabled()
  })

  it('removes an item and returns to the empty state', async () => {
    seedCart([mugInCart(1)])
    renderWithProviders(<Cart />)
    await userEvent.click(screen.getByRole('button', { name: 'حذف Mug از سبد' }))
    expect(screen.getByRole('heading', { name: 'سبد خرید خالی است' })).toBeInTheDocument()
  })
})
