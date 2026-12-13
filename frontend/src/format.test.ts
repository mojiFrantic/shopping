import { describe, expect, it } from 'vitest'
import { formatPrice } from './format'

describe('formatPrice', () => {
  it('uses Persian digits and the Toman unit', () => {
    const text = formatPrice('20000000')
    expect(text).toContain('تومان')
    expect(text).toMatch(/[۰-۹]/)
    expect(text).not.toMatch(/[0-9]/)
  })
})
