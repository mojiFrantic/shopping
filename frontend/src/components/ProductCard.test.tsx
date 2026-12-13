import { render, screen } from '@testing-library/react'
import { MemoryRouter } from 'react-router-dom'
import { describe, expect, it } from 'vitest'
import ProductCard from './ProductCard'
import { mug } from '../test/utils'

function renderCard(stock: number) {
  render(
    <MemoryRouter>
      <ul>
        <ProductCard product={{ ...mug, stock }} />
      </ul>
    </MemoryRouter>,
  )
}

describe('ProductCard', () => {
  it('links to the product page', () => {
    renderCard(5)
    expect(screen.getByRole('link')).toHaveAttribute('href', '/products/mug')
    expect(screen.getByRole('heading', { name: 'Mug' })).toBeInTheDocument()
  })

  it('shows a text label when sold out', () => {
    renderCard(0)
    expect(screen.getByText('ناموجود')).toBeInTheDocument()
  })

  it('warns when stock is low', () => {
    renderCard(2)
    expect(screen.getByText(/تنها ۲ عدد باقی مانده/)).toBeInTheDocument()
  })

  it('shows no stock label when stock is plentiful', () => {
    renderCard(10)
    expect(screen.queryByText('ناموجود')).not.toBeInTheDocument()
    expect(screen.queryByText(/باقی مانده/)).not.toBeInTheDocument()
  })
})
