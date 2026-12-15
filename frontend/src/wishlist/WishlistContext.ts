import { createContext } from 'react'

export interface WishlistContextValue {
  slugs: string[]
  count: number
  has: (slug: string) => boolean
  toggle: (slug: string) => void
}

export const WishlistContext = createContext<WishlistContextValue | null>(null)
