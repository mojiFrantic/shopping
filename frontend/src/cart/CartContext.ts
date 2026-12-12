import { createContext } from 'react'

export interface CartItem {
  slug: string
  name: string
  price: string
  stock: number
  quantity: number
}

export interface CartContextValue {
  items: CartItem[]
  count: number
  total: number
  add: (item: Omit<CartItem, 'quantity'>) => void
  setQuantity: (slug: string, quantity: number) => void
  remove: (slug: string) => void
  clear: () => void
}

export const CartContext = createContext<CartContextValue | null>(null)
