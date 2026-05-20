import { useQuery } from '@tanstack/react-query'
import { fetchProductBySlug } from '../services/products.service'

export function useProduct(slug: string) {
  return useQuery({
    queryKey: ['product', slug],
    queryFn: () => fetchProductBySlug(slug),
    enabled: !!slug,
    staleTime: 60_000,
  })
}
