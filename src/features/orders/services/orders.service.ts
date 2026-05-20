import { api } from '../../../lib/axios'
import type { CreateOrderPayload, Order, PaginatedOrders } from '../types/order.types'

export const ordersService = {
  create: async (payload: CreateOrderPayload): Promise<Order> => {
    const { data } = await api.post<Order>('/orders', payload)
    return data
  },

  getMyOrders: async (page = 1, limit = 10): Promise<PaginatedOrders> => {
    const { data } = await api.get<PaginatedOrders>('/orders/me', {
      params: { page, limit },
    })
    return data
  },

  getMyOrder: async (id: string): Promise<Order> => {
    const { data } = await api.get<Order>(`/orders/me/${id}`)
    return data
  },
}
