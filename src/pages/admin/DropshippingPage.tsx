import { useState } from 'react'
import { useQuery, useMutation, useQueryClient } from '@tanstack/react-query'
import { adminOrdersService } from '../../features/orders/services/admin-orders.service'
import { Badge } from '../../components/ui/Badge'
import { Button } from '../../components/ui/Button'
import type { Order, OrderStatus } from '../../features/orders/types/order.types'

const STATUS_LABEL: Record<OrderStatus, string> = {
  PENDENTE: 'Pendente',
  PAGO: 'Pago — Aguarda compra',
  PROCESSANDO: 'Comprado',
  ENVIADO: 'Enviado ao cliente',
  ENTREGUE: 'Entregue',
  CANCELADO: 'Cancelado',
}

const STATUS_VARIANT: Record<
  OrderStatus,
  'info' | 'success' | 'warning' | 'danger' | 'neutral'
> = {
  PENDENTE: 'neutral',
  PAGO: 'warning',
  PROCESSANDO: 'info',
  ENVIADO: 'success',
  ENTREGUE: 'success',
  CANCELADO: 'danger',
}

/* ── Detalhe do pedido dropshipping ─────────────────────────────────── */
function OrderDetailModal({
  order,
  onClose,
}: {
  order: Order
  onClose: () => void
}) {
  const qc = useQueryClient()
  const [status, setStatus] = useState<OrderStatus>(order.status)
  const [tracking, setTracking] = useState(order.trackingCode ?? '')

  const mutation = useMutation({
    mutationFn: () =>
      adminOrdersService.updateStatus(order.id, {
        status,
        trackingCode: tracking || undefined,
      }),
    onSuccess: () => {
      void qc.invalidateQueries({ queryKey: ['admin', 'dropshipping'] })
      onClose()
    },
  })

  const shortId = order.id.slice(0, 8).toUpperCase()
  const fmt = (n: number) =>
    n.toLocaleString('pt-BR', { style: 'currency', currency: 'BRL' })

  return (
    <div className="fixed inset-0 bg-black/50 z-50 flex items-center justify-center p-4 overflow-y-auto">
      <div className="bg-white w-full max-w-lg my-4 p-6 space-y-5">
        <div className="flex justify-between items-start">
          <div>
            <h2 className="font-heading font-bold text-dark text-lg">
              Pedido Dropshipping #{shortId}
            </h2>
            <Badge variant={STATUS_VARIANT[order.status]} className="mt-1">
              {STATUS_LABEL[order.status]}
            </Badge>
          </div>
          <button onClick={onClose} className="text-slate-400 hover:text-dark text-2xl leading-none">×</button>
        </div>

        {/* Dados do cliente */}
        <div className="border border-slate-200 p-4 space-y-1.5">
          <h3 className="font-heading text-xs font-bold uppercase tracking-widest text-dark mb-3">
            Dados do Cliente (destinatário)
          </h3>
          <p className="text-sm font-body"><span className="text-slate-500">Nome:</span> {order.customerName}</p>
          <p className="text-sm font-body"><span className="text-slate-500">E-mail:</span> {order.customerEmail}</p>
          <p className="text-sm font-body"><span className="text-slate-500">Telefone:</span> {order.customerPhone}</p>
          <p className="text-sm font-body"><span className="text-slate-500">CPF:</span> {order.customerCpf}</p>
          <p className="text-sm font-body">
            <span className="text-slate-500">Endereço:</span>{' '}
            {order.addressStreet}, {order.addressNumber}
            {order.addressComplement && ` — ${order.addressComplement}`}
          </p>
          <p className="text-sm font-body">
            <span className="text-slate-500">Cidade/UF:</span> {order.addressCity}/{order.addressState}
          </p>
          <p className="text-sm font-body"><span className="text-slate-500">CEP:</span> {order.addressZipCode}</p>
        </div>

        {/* Itens para comprar */}
        <div className="border border-slate-200 p-4 space-y-3">
          <h3 className="font-heading text-xs font-bold uppercase tracking-widest text-dark mb-3">
            Itens para Comprar no Fornecedor
          </h3>
          {order.items.map((item) => (
            <div key={item.id} className="flex justify-between items-start gap-3">
              <div className="flex-1">
                <p className="text-sm font-body text-dark">{item.productName}</p>
                <p className="text-xs text-slate-500">Qtd: {item.quantity}</p>
                {item.productSlug && (
                  <p className="text-xs text-slate-400 font-mono">{item.productSlug}</p>
                )}
              </div>
              <div className="text-right">
                <p className="text-sm font-heading font-semibold text-dark">
                  {fmt(item.subtotal)}
                </p>
                <p className="text-xs text-slate-500">
                  Unitário: {fmt(item.unitPrice)}
                </p>
              </div>
            </div>
          ))}
          <div className="border-t border-slate-100 pt-3 flex justify-between font-heading font-bold text-dark">
            <span>Total pago pelo cliente</span>
            <span>{fmt(order.total)}</span>
          </div>
        </div>

        {/* Atualizar status */}
        <div className="space-y-3">
          <h3 className="font-heading text-xs font-bold uppercase tracking-widest text-dark">
            Atualizar Status
          </h3>
          <select
            value={status}
            onChange={(e) => setStatus(e.target.value as OrderStatus)}
            className="w-full h-11 px-4 border border-slate-300 bg-white font-body text-slate-900 focus:outline-none focus:ring-2 focus:ring-primary"
          >
            {(Object.keys(STATUS_LABEL) as OrderStatus[]).map((s) => (
              <option key={s} value={s}>{STATUS_LABEL[s]}</option>
            ))}
          </select>

          <div>
            <label className="text-sm font-body font-medium text-slate-700 block mb-1">
              Código de rastreio (quando enviado)
            </label>
            <input
              value={tracking}
              onChange={(e) => setTracking(e.target.value)}
              placeholder="BR000000000BR"
              className="w-full h-11 px-4 border border-slate-300 bg-white font-body text-sm text-slate-900 focus:outline-none focus:ring-2 focus:ring-primary"
            />
          </div>
        </div>

        {mutation.isError && (
          <p className="text-sm text-danger">Erro ao atualizar. Tente novamente.</p>
        )}

        <div className="flex gap-3">
          <Button variant="secondary" className="flex-1" onClick={onClose}>
            Fechar
          </Button>
          <Button
            className="flex-1"
            onClick={() => mutation.mutate()}
            disabled={mutation.isPending}
          >
            {mutation.isPending ? 'Salvando...' : 'Salvar Status'}
          </Button>
        </div>
      </div>
    </div>
  )
}

/* ── Main page ──────────────────────────────────────────────────────────── */
export default function DropshippingPage() {
  const [page, setPage] = useState(1)
  const [selectedOrder, setSelectedOrder] = useState<Order | null>(null)

  const { data, isLoading } = useQuery({
    queryKey: ['admin', 'dropshipping', page],
    queryFn: () => adminOrdersService.getAll(page, 20, undefined, 'DROPSHIPPING'),
    staleTime: 15_000,
  })

  const paidCount = data?.data.filter((o) => o.status === 'PAGO').length ?? 0

  return (
    <div>
      <h1 className="font-heading text-2xl font-bold text-dark uppercase tracking-widest mb-2">
        Dropshipping
      </h1>
      <p className="text-sm font-body text-slate-500 mb-6">
        Pedidos que precisam ser comprados no fornecedor e enviados diretamente ao cliente.
      </p>

      {/* Alerta de pedidos aguardando compra */}
      {paidCount > 0 && (
        <div className="bg-yellow-50 border border-yellow-200 px-4 py-3 mb-6 flex items-center gap-3">
          <span className="text-yellow-600 font-heading font-bold text-sm">
            ⚠ {paidCount} pedido{paidCount !== 1 ? 's' : ''} aguardando compra no fornecedor
          </span>
        </div>
      )}

      {/* Table */}
      <div className="bg-white border border-slate-200 overflow-x-auto">
        <table className="w-full text-sm">
          <thead>
            <tr className="border-b border-slate-100 bg-slate-50">
              {['Pedido', 'Cliente', 'Itens', 'Total', 'Status', 'Data', ''].map((h) => (
                <th
                  key={h}
                  className="text-left px-4 py-3 font-heading font-semibold text-xs uppercase tracking-widest text-slate-500"
                >
                  {h}
                </th>
              ))}
            </tr>
          </thead>
          <tbody>
            {isLoading &&
              [...Array(5)].map((_, i) => (
                <tr key={i} className="border-b border-slate-50">
                  {[...Array(7)].map((_, j) => (
                    <td key={j} className="px-4 py-3">
                      <div className="animate-pulse h-4 bg-slate-100 rounded" />
                    </td>
                  ))}
                </tr>
              ))}

            {!isLoading && data?.data.length === 0 && (
              <tr>
                <td colSpan={7} className="px-4 py-12 text-center text-slate-400">
                  Nenhum pedido dropshipping encontrado.
                </td>
              </tr>
            )}

            {!isLoading &&
              data?.data.map((order) => (
                <tr
                  key={order.id}
                  className="border-b border-slate-50 hover:bg-slate-50 transition-colors"
                >
                  <td className="px-4 py-3 font-mono text-xs text-slate-600">
                    #{order.id.slice(0, 8).toUpperCase()}
                  </td>
                  <td className="px-4 py-3">
                    <p className="font-body text-dark text-sm">{order.customerName}</p>
                    <p className="text-xs text-slate-400">{order.addressCity}/{order.addressState}</p>
                  </td>
                  <td className="px-4 py-3 text-slate-600">
                    {order.items.length} item{order.items.length !== 1 ? 'ns' : ''}
                  </td>
                  <td className="px-4 py-3 font-heading font-semibold text-dark">
                    {order.total.toLocaleString('pt-BR', { style: 'currency', currency: 'BRL' })}
                  </td>
                  <td className="px-4 py-3">
                    <Badge variant={STATUS_VARIANT[order.status]}>
                      {STATUS_LABEL[order.status]}
                    </Badge>
                  </td>
                  <td className="px-4 py-3 text-slate-500 text-xs">
                    {new Date(order.createdAt).toLocaleDateString('pt-BR')}
                  </td>
                  <td className="px-4 py-3">
                    <button
                      onClick={() => setSelectedOrder(order)}
                      className="text-xs font-heading font-semibold text-primary hover:underline"
                    >
                      Ver / Gerenciar
                    </button>
                  </td>
                </tr>
              ))}
          </tbody>
        </table>
      </div>

      {/* Pagination */}
      {data && data.lastPage > 1 && (
        <div className="flex items-center justify-between mt-4">
          <p className="text-sm text-slate-500">{data.total} pedidos</p>
          <div className="flex gap-2">
            <Button variant="secondary" size="sm" onClick={() => setPage((p) => p - 1)} disabled={page === 1}>
              ← Anterior
            </Button>
            <Button variant="secondary" size="sm" onClick={() => setPage((p) => p + 1)} disabled={page >= data.lastPage}>
              Próxima →
            </Button>
          </div>
        </div>
      )}

      {selectedOrder && (
        <OrderDetailModal order={selectedOrder} onClose={() => setSelectedOrder(null)} />
      )}
    </div>
  )
}
