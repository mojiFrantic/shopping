import { act, renderHook } from '@testing-library/react'
import type { ReactNode } from 'react'
import { describe, expect, it } from 'vitest'
import CartProvider from './CartProvider'
import { useCart } from './useCart'

const wrapper = ({ children }: { children: ReactNode }) => (
  <CartProvider>{children}</CartProvider>
)

const mug = { slug: 'mug', name: 'Mug', price: '10000', stock: 3 }

function setup() {
  return renderHook(() => useCart(), { wrapper })
}

describe('CartProvider', () => {
  it('starts empty', () => {
    const { result } = setup()
    expect(result.current.items).toEqual([])
    expect(result.current.count).toBe(0)
    expect(result.current.total).toBe(0)
  })

  it('adds an item and computes count and total', () => {
    const { result } = setup()
    act(() => result.current.add(mug))
    expect(result.current.count).toBe(1)
    expect(result.current.total).toBe(10000)
  })

  it('increments an existing item but never above stock', () => {
    const { result } = setup()
    for (let i = 0; i < 10; i++) act(() => result.current.add(mug))
    expect(result.current.items).toHaveLength(1)
    expect(result.current.items[0].quantity).toBe(3)
  })

  it('clamps setQuantity between 1 and stock', () => {
    const { result } = setup()
    act(() => result.current.add(mug))
    act(() => result.current.setQuantity('mug', 0))
    expect(result.current.items[0].quantity).toBe(1)
    act(() => result.current.setQuantity('mug', 99))
    expect(result.current.items[0].quantity).toBe(3)
  })

  it('removes and clears items', () => {
    const { result } = setup()
    act(() => result.current.add(mug))
    act(() => result.current.add({ ...mug, slug: 'cup', name: 'Cup' }))
    act(() => result.current.remove('mug'))
    expect(result.current.items.map((i) => i.slug)).toEqual(['cup'])
    act(() => result.current.clear())
    expect(result.current.items).toEqual([])
  })

  it('persists the cart to localStorage', () => {
    const { result } = setup()
    act(() => result.current.add(mug))
    expect(JSON.parse(localStorage.getItem('cart') ?? '[]')).toHaveLength(1)
  })

  it('restores a saved cart', () => {
    localStorage.setItem(
      'cart',
      JSON.stringify([{ ...mug, quantity: 2 }]),
    )
    const { result } = setup()
    expect(result.current.count).toBe(2)
  })

  it('ignores corrupt or non-array saved data', () => {
    localStorage.setItem('cart', '{"not":"an array"}')
    expect(setup().result.current.items).toEqual([])
    localStorage.setItem('cart', '{broken json')
    expect(setup().result.current.items).toEqual([])
  })
})
