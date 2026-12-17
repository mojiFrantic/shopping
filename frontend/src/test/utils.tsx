import { render } from '@testing-library/react'
import type { ReactElement } from 'react'
import { MemoryRouter } from 'react-router-dom'
import type { Product } from '../api'
import CartProvider from '../cart/CartProvider'
import type { CartItem } from '../cart/CartContext'

export const mug: Product = {
  id: 1,
  name: 'Mug',
  slug: 'mug',
  description: 'A sturdy mug',
  price: '10000',
  stock: 5,
  image: null,
}

export const mugInCart = (quantity: number, stock = 5): CartItem => ({
  slug: 'mug',
  name: 'Mug',
  price: '10000',
  stock,
  quantity,
})

export function seedCart(items: CartItem[]) {
  localStorage.setItem('cart', JSON.stringify(items))
}

export function page(results: Product[]) {
  return { count: results.length, next: null, previous: null, results }
}

export function renderWithProviders(ui: ReactElement, route = '/') {
  return render(
    <MemoryRouter initialEntries={[route]}>
      <CartProvider>{ui}</CartProvider>
    </MemoryRouter>,
  )
}
