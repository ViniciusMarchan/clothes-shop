import { api } from '../../../lib/axios'
import type { Order, PaginatedOrders, OrderStatus } from '../types/order.types'

export interface UpdateOrderStatusPayload {
  status: OrderStatus
  trackingCode?: string
  notes?: string
}

export interface OrderMetrics {
  totalOrders: number
  paidOrders: number
  revenue: number
  revenueMonth: number
  ordersToday: number
  averageTicket: number
}

export const adminOrdersService = {
  getAll: async (
    page = 1,
    limit = 20,
    status?: OrderStatus,
    type?: 'ESTOQUE' | 'DROPSHIPPING',
  ): Promise<PaginatedOrders> => {
    const { data } = await api.get<PaginatedOrders>('/orders/admin', {
      params: { page, limit, status, type },
    })
    return data
  },

  updateStatus: async (
    id: string,
    payload: UpdateOrderStatusPayload,
  ): Promise<Order> => {
    const { data } = await api.patch<Order>(`/orders/admin/${id}/status`, payload)
    return data
  },

  getMetrics: async (): Promise<OrderMetrics> => {
    const { data } = await api.get<OrderMetrics>('/orders/admin/metrics')
    return data
  },
}
