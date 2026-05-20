import { Link, useParams } from 'react-router-dom'
import { useMyOrder } from '../../features/orders/hooks/useOrders'
import { useAuthStore } from '../../store/auth.store'
import { Button } from '../../components/ui/Button'
import { Badge } from '../../components/ui/Badge'
import type { OrderStatus } from '../../features/orders/types/order.types'

const STATUS_LABEL: Record<OrderStatus, string> = {
  PENDENTE: 'Pendente',
  PAGO: 'Pago',
  PROCESSANDO: 'Processando',
  ENVIADO: 'Enviado',
  ENTREGUE: 'Entregue',
  CANCELADO: 'Cancelado',
}

const STATUS_VARIANT: Record<
  OrderStatus,
  'info' | 'success' | 'warning' | 'danger' | 'neutral'
> = {
  PENDENTE: 'warning',
  PAGO: 'info',
  PROCESSANDO: 'info',
  ENVIADO: 'success',
  ENTREGUE: 'success',
  CANCELADO: 'danger',
}

export default function OrderConfirmationPage() {
  const { id } = useParams<{ id: string }>()
  const isAuthenticated = useAuthStore((s) => s.isAuthenticated)
  const { data: order, isLoading, isError } = useMyOrder(id ?? '')

  if (!isAuthenticated) {
    return (
      <main className="min-h-screen bg-[#f9f8f6] flex items-center justify-center px-4 py-16">
        <div className="text-center max-w-md">
          <div className="text-6xl mb-6">✓</div>
          <h1 className="font-heading text-2xl font-bold text-dark mb-3">
            Pedido realizado!
          </h1>
          <p className="text-slate-600 font-body mb-2">
            Número do pedido:{' '}
            <span className="font-mono font-semibold text-dark">
              #{id?.slice(0, 8).toUpperCase()}
            </span>
          </p>
          <p className="text-slate-500 font-body text-sm mb-8">
            Você receberá atualizações por e-mail.
          </p>
          <Link to="/produtos">
            <Button variant="cta">Continuar comprando</Button>
          </Link>
        </div>
      </main>
    )
  }

  if (isLoading) {
    return (
      <main className="min-h-screen bg-[#f9f8f6] flex items-center justify-center">
        <div className="animate-pulse space-y-4 w-full max-w-lg px-4">
          <div className="h-8 bg-slate-200 rounded w-1/2 mx-auto" />
          <div className="h-4 bg-slate-200 rounded w-3/4 mx-auto" />
          <div className="h-40 bg-slate-200 rounded" />
        </div>
      </main>
    )
  }

  if (isError || !order) {
    return (
      <main className="min-h-screen bg-[#f9f8f6] flex items-center justify-center px-4">
        <div className="text-center">
          <div className="text-6xl mb-4">✓</div>
          <h1 className="font-heading text-2xl font-bold text-dark mb-2">
            Pedido realizado!
          </h1>
          <p className="text-slate-500 font-body text-sm mb-6">
            #{id?.slice(0, 8).toUpperCase()}
          </p>
          <Link to="/conta">
            <Button variant="secondary" size="sm">
              Ver meus pedidos
            </Button>
          </Link>
        </div>
      </main>
    )
  }

  return (
    <main className="min-h-screen bg-[#f9f8f6] py-16 px-4">
      <div className="max-w-2xl mx-auto">
        {/* Success header */}
        <div className="text-center mb-10">
          <div className="w-16 h-16 bg-dark flex items-center justify-center text-white text-2xl mx-auto mb-4">
            ✓
          </div>
          <h1 className="font-heading text-2xl font-bold text-dark uppercase tracking-widest mb-2">
            Pedido Confirmado
          </h1>
          <p className="text-slate-500 font-body">
            #{order.id.slice(0, 8).toUpperCase()} ·{' '}
            <Badge variant={STATUS_VARIANT[order.status]}>
              {STATUS_LABEL[order.status]}
            </Badge>
          </p>
        </div>

        {/* Items */}
        <div className="bg-white border border-slate-200 p-6 mb-4">
          <h2 className="font-heading text-sm font-bold uppercase tracking-widest text-dark mb-4">
            Itens do pedido
          </h2>
          <div className="space-y-3">
            {order.items.map((item) => (
              <div key={item.id} className="flex justify-between items-center">
                <div>
                  <p className="font-body text-sm text-dark">{item.productName}</p>
                  <p className="text-xs text-slate-500">Qtd: {item.quantity}</p>
                </div>
                <p className="font-heading font-semibold text-dark text-sm">
                  {item.subtotal.toLocaleString('pt-BR', {
                    style: 'currency',
                    currency: 'BRL',
                  })}
                </p>
              </div>
            ))}
          </div>

          <div className="border-t border-slate-100 mt-4 pt-4 space-y-1.5">
            <div className="flex justify-between text-sm text-slate-500">
              <span>Subtotal</span>
              <span>
                {order.subtotal.toLocaleString('pt-BR', {
                  style: 'currency',
                  currency: 'BRL',
                })}
              </span>
            </div>
            <div className="flex justify-between text-sm text-slate-500">
              <span>Frete</span>
              <span>
                {order.shippingCost.toLocaleString('pt-BR', {
                  style: 'currency',
                  currency: 'BRL',
                })}
              </span>
            </div>
            <div className="flex justify-between font-heading font-bold text-dark">
              <span>Total</span>
              <span>
                {order.total.toLocaleString('pt-BR', {
                  style: 'currency',
                  currency: 'BRL',
                })}
              </span>
            </div>
          </div>
        </div>

        {/* Delivery info */}
        <div className="bg-white border border-slate-200 p-6 mb-8">
          <h2 className="font-heading text-sm font-bold uppercase tracking-widest text-dark mb-3">
            Endereço de entrega
          </h2>
          <p className="font-body text-sm text-slate-600">
            {order.addressStreet}, {order.addressNumber}
            {order.addressComplement && ` — ${order.addressComplement}`}
            <br />
            {order.addressNeighborhood} · {order.addressCity}/{order.addressState}
            <br />
            CEP {order.addressZipCode}
          </p>
          {order.trackingCode && (
            <p className="mt-3 text-sm text-slate-600">
              Código de rastreio:{' '}
              <span className="font-mono font-semibold text-dark">
                {order.trackingCode}
              </span>
            </p>
          )}
        </div>

        <div className="flex gap-4 justify-center">
          <Link to="/conta">
            <Button variant="secondary">Ver todos os pedidos</Button>
          </Link>
          <Link to="/produtos">
            <Button variant="cta">Continuar comprando</Button>
          </Link>
        </div>
      </div>
    </main>
  )
}
