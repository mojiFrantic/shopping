import { useEffect, useState, type ReactNode } from 'react'
import {
  CartContext,
  type CartContextValue,
  type CartItem,
} from './CartContext'

const STORAGE_KEY = 'cart'
const MAX_PER_ITEM = 100

function load(): CartItem[] {
  try {
    const raw = localStorage.getItem(STORAGE_KEY)
    const parsed: unknown = raw ? JSON.parse(raw) : []
    return Array.isArray(parsed) ? (parsed as CartItem[]) : []
  } catch {
    return []
  }
}

const clamp = (quantity: number, stock: number) =>
  Math.max(1, Math.min(quantity, stock, MAX_PER_ITEM))

export default function CartProvider({ children }: { children: ReactNode }) {
  const [items, setItems] = useState<CartItem[]>(load)

  useEffect(() => {
    try {
      localStorage.setItem(STORAGE_KEY, JSON.stringify(items))
    } catch {
      // storage may be unavailable (private mode, quota); the cart still works
    }
  }, [items])

  const value: CartContextValue = {
    items,
    count: items.reduce((sum, i) => sum + i.quantity, 0),
    total: items.reduce((sum, i) => sum + Number(i.price) * i.quantity, 0),
    add: (item) =>
      setItems((current) => {
        const existing = current.find((i) => i.slug === item.slug)
        if (!existing) return [...current, { ...item, quantity: 1 }]
        return current.map((i) =>
          i.slug === item.slug
            ? { ...i, ...item, quantity: clamp(i.quantity + 1, item.stock) }
            : i,
        )
      }),
    setQuantity: (slug, quantity) =>
      setItems((current) =>
        current.map((i) =>
          i.slug === slug ? { ...i, quantity: clamp(quantity, i.stock) } : i,
        ),
      ),
    remove: (slug) =>
      setItems((current) => current.filter((i) => i.slug !== slug)),
    clear: () => setItems([]),
  }

  return <CartContext.Provider value={value}>{children}</CartContext.Provider>
}
