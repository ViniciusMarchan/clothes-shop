export type OrderStatus =
  | 'PENDENTE'
  | 'PAGO'
  | 'PROCESSANDO'
  | 'ENVIADO'
  | 'ENTREGUE'
  | 'CANCELADO'

export type PaymentMethod = 'CARTAO' | 'PIX' | 'BOLETO'

export interface OrderItem {
  id: string
  productId: string
  productName: string
  productSlug: string | null
  productImage: string | null
  unitPrice: number
  quantity: number
  subtotal: number
}

export interface Order {
  id: string
  userId: string | null
  items: OrderItem[]
  customerName: string
  customerEmail: string
  customerPhone: string
  customerCpf: string
  addressZipCode: string
  addressStreet: string
  addressNumber: string
  addressComplement: string | null
  addressNeighborhood: string
  addressCity: string
  addressState: string
  subtotal: number
  shippingCost: number
  total: number
  paymentMethod: PaymentMethod
  status: OrderStatus
  trackingCode: string | null
  notes: string | null
  createdAt: string
  updatedAt: string
}

export interface PaginatedOrders {
  data: Order[]
  total: number
  page: number
  lastPage: number
}

export interface CreateOrderPayload {
  items: {
    productId: string
    productName: string
    productSlug?: string
    productImage?: string
    unitPrice: number
    quantity: number
  }[]
  customerName: string
  customerEmail: string
  customerPhone: string
  customerCpf: string
  addressZipCode: string
  addressStreet: string
  addressNumber: string
  addressComplement?: string
  addressNeighborhood: string
  addressCity: string
  addressState: string
  shippingCost: number
  paymentMethod: PaymentMethod
  notes?: string
}
