import { useQuery } from '@tanstack/react-query'
import { fetchProducts } from '../services/products.service'
import type { ProductFilters } from '../../../types/product.types'

export function useProducts(filters: ProductFilters = {}) {
  return useQuery({
    queryKey: ['products', filters],
    queryFn: () => fetchProducts(filters),
    staleTime: 60_000,
  })
}
