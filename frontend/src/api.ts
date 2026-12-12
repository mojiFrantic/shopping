export interface Product {
  id: number
  name: string
  slug: string
  description: string
  price: string
  stock: number
}

interface Page<T> {
  count: number
  next: string | null
  previous: string | null
  results: T[]
}

async function get<T>(path: string): Promise<T> {
  const response = await fetch(`/api${path}`)
  if (!response.ok) throw new Error(`Request failed: ${response.status}`)
  return response.json()
}

export const fetchProducts = () => get<Page<Product>>('/products/')
export const fetchProduct = (slug: string) => get<Product>(`/products/${slug}/`)