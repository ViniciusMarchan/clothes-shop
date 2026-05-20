import { useQuery } from '@tanstack/react-query'
import { ordersService } from '../services/orders.service'
import { useAuthStore } from '../../../store/auth.store'

export function useMyOrders(page = 1) {
  const isAuthenticated = useAuthStore((s) => s.isAuthenticated)

  return useQuery({
    queryKey: ['orders', 'mine', page],
    queryFn: () => ordersService.getMyOrders(page),
    enabled: isAuthenticated,
    staleTime: 30_000,
  })
}

export function useMyOrder(id: string) {
  const isAuthenticated = useAuthStore((s) => s.isAuthenticated)

  return useQuery({
    queryKey: ['orders', 'mine', id],
    queryFn: () => ordersService.getMyOrder(id),
    enabled: isAuthenticated && !!id,
    staleTime: 30_000,
  })
}
