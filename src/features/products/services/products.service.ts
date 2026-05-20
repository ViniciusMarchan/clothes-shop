import { api } from '../../../lib/axios'
import type { PaginatedProducts, Product, ProductFilters } from '../../../types/product.types'

export async function fetchProducts(
  filters: ProductFilters = {},
): Promise<PaginatedProducts> {
  const params = new URLSearchParams()
  if (filters.search) params.set('search', filters.search)
  if (filters.category) params.set('category', filters.category)
  if (filters.page) params.set('page', String(filters.page))
  if (filters.limit) params.set('limit', String(filters.limit))
  if (filters.sort) params.set('sort', filters.sort)

  const { data } = await api.get<PaginatedProducts>(
    `/products?${params.toString()}`,
  )
  return data
}

export async function fetchProductBySlug(slug: string): Promise<Product> {
  const { data } = await api.get<Product>(`/products/${slug}`)
  return data
}
