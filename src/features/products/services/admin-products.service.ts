import { api } from '../../../lib/axios'
import type { Product, PaginatedProducts, ProductFilters } from '../../../types/product.types'

export interface CreateProductPayload {
  name: string
  description?: string
  price: number
  comparePrice?: number
  images?: string[]
  category?: string
  stock?: number
  isDropshipping?: boolean
  supplierUrl?: string
}

export const adminProductsService = {
  getAll: async (filters: ProductFilters = {}): Promise<PaginatedProducts> => {
    const { data } = await api.get<PaginatedProducts>('/products', { params: filters })
    return data
  },

  create: async (payload: CreateProductPayload): Promise<Product> => {
    const { data } = await api.post<Product>('/products', payload)
    return data
  },

  update: async (id: string, payload: Partial<CreateProductPayload>): Promise<Product> => {
    const { data } = await api.put<Product>(`/products/${id}`, payload)
    return data
  },

  remove: async (id: string): Promise<void> => {
    await api.delete(`/products/${id}`)
  },
}
