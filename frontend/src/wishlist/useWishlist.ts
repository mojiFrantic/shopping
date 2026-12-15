import { useContext } from 'react'
import { WishlistContext, type WishlistContextValue } from './WishlistContext'

// Without a provider (for example in isolated component tests) the wishlist is
// simply empty and read-only, so components never crash.
const empty: WishlistContextValue = {
  slugs: [],
  count: 0,
  has: () => false,
  toggle: () => {},
}

export function useWishlist(): WishlistContextValue {
  return useContext(WishlistContext) ?? empty
}
