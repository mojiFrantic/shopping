import { fireEvent, render, screen } from '@testing-library/react'
import { describe, expect, it } from 'vitest'
import { mug } from '../test/utils'
import ProductImage from './ProductImage'

const withImage = { ...mug, image: '/media/products/a.png' }

describe('ProductImage', () => {
  it('shows a letter tile when the product has no image', () => {
    const { container } = render(<ProductImage product={mug} />)
    expect(container.querySelector('img')).toBeNull()
    expect(screen.getByText('M')).toBeInTheDocument()
  })

  it('shows the picture as decorative by default', () => {
    const { container } = render(<ProductImage product={withImage} />)
    const img = container.querySelector('img')
    expect(img).toHaveAttribute('src', '/media/products/a.png')
    expect(img).toHaveAttribute('alt', '')
  })

  it('gives the picture a text alternative on request', () => {
    render(<ProductImage product={withImage} describe />)
    expect(screen.getByRole('img', { name: 'Mug' })).toBeInTheDocument()
  })

  it('falls back to the tile when the file fails to load', () => {
    const { container } = render(<ProductImage product={withImage} />)
    fireEvent.error(container.querySelector('img')!)
    expect(container.querySelector('img')).toBeNull()
    expect(screen.getByText('M')).toBeInTheDocument()
  })

  it('tries again when the product changes after a failure', () => {
    const { container, rerender } = render(<ProductImage product={withImage} />)
    fireEvent.error(container.querySelector('img')!)
    rerender(
      <ProductImage product={{ ...withImage, image: '/media/products/b.png' }} />,
    )
    expect(container.querySelector('img')).toHaveAttribute(
      'src',
      '/media/products/b.png',
    )
  })
})
