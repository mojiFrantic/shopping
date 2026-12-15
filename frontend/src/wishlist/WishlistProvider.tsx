import { useEffect, useState, type ReactNode } from 'react'
import { WishlistContext, type WishlistContextValue } from './WishlistContext'

const STORAGE_KEY = 'wishlist'

function load(): string[] {
  try {
    const raw = localStorage.getItem(STORAGE_KEY)
    const parsed: unknown = raw ? JSON.parse(raw) : []
    return Array.isArray(parsed)
      ? parsed.filter((value): value is string => typeof value === 'string')
      : []
  } catch {
    return []
  }
}

export default function WishlistProvider({ children }: { children: ReactNode }) {
  const [slugs, setSlugs] = useState<string[]>(load)

  useEffect(() => {
    try {
      localStorage.setItem(STORAGE_KEY, JSON.stringify(slugs))
    } catch {
      // storage may be unavailable; the list still works for this visit
    }
  }, [slugs])

  const value: WishlistContextValue = {
    slugs,
    count: slugs.length,
    has: (slug) => slugs.includes(slug),
    toggle: (slug) =>
      setSlugs((current) =>
        current.includes(slug) ? current.filter((s) => s !== slug) : [slug, ...current],
      ),
  }

  return <WishlistContext.Provider value={value}>{children}</WishlistContext.Provider>
}
