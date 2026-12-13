import { afterEach, describe, expect, it, vi } from 'vitest'
import { ApiError, errorMessages, fetchProducts } from './api'

afterEach(() => {
  vi.restoreAllMocks()
})

function mockFetch(status: number, body: unknown) {
  return vi
    .spyOn(globalThis, 'fetch')
    .mockResolvedValue(new Response(JSON.stringify(body), { status }))
}

describe('errorMessages', () => {
  it('flattens nested DRF validation errors', () => {
    const error = new ApiError(400, {
      email: ['Enter a valid email address.'],
      items: { 0: { product: ['Object with slug=x does not exist.'] } },
    })
    expect(errorMessages(error)).toEqual([
      'Enter a valid email address.',
      'Object with slug=x does not exist.',
    ])
  })

  it('falls back to a generic Persian message', () => {
    expect(errorMessages(new Error('boom'))).toEqual([
      'خطایی رخ داد. دوباره تلاش کنید.',
    ])
    expect(errorMessages(new ApiError(500, null))).toHaveLength(1)
  })
})

describe('request helpers', () => {
  it('calls the API under /api and returns parsed JSON', async () => {
    const spy = mockFetch(200, { count: 0, results: [] })
    await expect(fetchProducts()).resolves.toEqual({ count: 0, results: [] })
    expect(spy).toHaveBeenCalledWith('/api/products/', undefined)
  })

  it('throws ApiError with the status on failure', async () => {
    mockFetch(500, { detail: 'oops' })
    await expect(fetchProducts()).rejects.toMatchObject({
      name: 'Error',
      status: 500,
      data: { detail: 'oops' },
    })
  })
})
