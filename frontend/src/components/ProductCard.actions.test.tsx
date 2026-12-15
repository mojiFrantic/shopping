import { render, screen } from '@testing-library/react'
import userEvent from '@testing-library/user-event'
import { MemoryRouter } from 'react-router-dom'
import { describe, expect, it, vi } from 'vitest'
import { mug } from '../test/utils'
import ProductCard from './ProductCard'

function renderCard(props: Partial<React.ComponentProps<typeof ProductCard>> = {}) {
  return render(
    <MemoryRouter>
      <ul>
        <ProductCard product={mug} {...props} />
      </ul>
    </MemoryRouter>,
  )
}

describe('ProductCard actions', () => {
  it('calls the quick-add handler', async () => {
    const onQuickAdd = vi.fn()
    renderCard({ onQuickAdd })
    await userEvent.click(screen.getByRole('button', { name: 'افزودن Mug به سبد' }))
    expect(onQuickAdd).toHaveBeenCalledTimes(1)
  })

  it('does not offer quick-add for sold-out products', () => {
    renderCard({ product: { ...mug, stock: 0 }, onQuickAdd: vi.fn() })
    expect(screen.queryByRole('button', { name: /به سبد/ })).not.toBeInTheDocument()
  })

  it('disables quick-add once the stock limit is reached', () => {
    renderCard({ onQuickAdd: vi.fn(), maxedOut: true })
    expect(screen.getByRole('button', { name: 'Mug به سقف موجودی رسیده است' })).toBeDisabled()
  })

  it('toggles the wishlist and reflects the state for assistive tech', async () => {
    const onToggleWish = vi.fn()
    renderCard({ onToggleWish, wished: true })
    const button = screen.getByRole('button', { name: 'حذف Mug از علاقه‌مندی‌ها' })
    expect(button).toHaveAttribute('aria-pressed', 'true')
    await userEvent.click(button)
    expect(onToggleWish).toHaveBeenCalledTimes(1)
  })
})
