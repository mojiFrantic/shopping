export interface Product {
  id: number
  name: string
  slug: string
  description: string
  price: string
  stock: number
  /** Optional: shown automatically once the backend starts sending images. */
  image?: string | null
}

export interface Page<T> {
  count: number
  next: string | null
  previous: string | null
  results: T[]
}

export interface OrderInput {
  full_name: string
  email: string
  address: string
  items: { product: string; quantity: number }[]
}

export interface Order {
  id: number
  status: string
  total: string
}

export interface PaymentResult {
  status: string
  ref_id: string
}

export class ApiError extends Error {
  status: number
  data: unknown

  constructor(status: number, data: unknown) {
    super(`Request failed: ${status}`)
    this.status = status
    this.data = data
  }
}

async function request<T>(path: string, init?: RequestInit): Promise<T> {
  const response = await fetch(`/api${path}`, init)
  const data: unknown = await response.json().catch(() => null)
  if (!response.ok) throw new ApiError(response.status, data)
  return data as T
}

const get = <T>(path: string) => request<T>(path)

const post = <T>(path: string, body?: unknown) =>
  request<T>(path, {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: body === undefined ? undefined : JSON.stringify(body),
  })

function flatten(value: unknown): string[] {
  if (typeof value === 'string') return [value]
  if (Array.isArray(value)) return value.flatMap(flatten)
  if (value && typeof value === 'object') {
    return Object.values(value).flatMap(flatten)
  }
  return []
}

export function errorMessages(error: unknown): string[] {
  if (error instanceof ApiError) {
    const messages = flatten(error.data)
    if (messages.length > 0) return messages
  }
  return ['خطایی رخ داد. دوباره تلاش کنید.']
}

export const fetchProducts = () => get<Page<Product>>('/products/')
export const fetchProductsPage = (page: number) =>
  get<Page<Product>>(`/products/?page=${page}`)
export const fetchProduct = (slug: string) => get<Product>(`/products/${slug}/`)
export const createOrder = (data: OrderInput) => post<Order>('/orders/', data)
export const startPayment = (orderId: number) =>
  post<{ payment_url: string }>(`/orders/${orderId}/pay/`)
export const confirmPayment = (authority: string, status: string) =>
  get<PaymentResult>(
    `/payments/callback/?Authority=${encodeURIComponent(authority)}&Status=${encodeURIComponent(status)}`,
  )
