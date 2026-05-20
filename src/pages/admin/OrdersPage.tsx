import { useState } from 'react'
import { useQuery, useMutation, useQueryClient } from '@tanstack/react-query'
import { adminOrdersService } from '../../features/orders/services/admin-orders.service'
import { Badge } from '../../components/ui/Badge'
import { Button } from '../../components/ui/Button'
import { Input } from '../../components/ui/Input'
import type { Order, OrderStatus } from '../../features/orders/types/order.types'

const ALL_STATUSES: OrderStatus[] = [
  'PENDENTE',
  'PAGO',
  'PROCESSANDO',
  'ENVIADO',
  'ENTREGUE',
  'CANCELADO',
]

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

const PAYMENT_LABEL: Record<string, string> = {
  CARTAO: 'Cartão',
  PIX: 'PIX',
  BOLETO: 'Boleto',
}

/* ── Edit status modal ─────────────────────────────────────────────── */
function EditStatusModal({
  order,
  onClose,
}: {
  order: Order
  onClose: () => void
}) {
  const qc = useQueryClient()
  const [status, setStatus] = useState<OrderStatus>(order.status)
  const [tracking, setTracking] = useState(order.trackingCode ?? '')
  const [notes, setNotes] = useState(order.notes ?? '')

  const mutation = useMutation({
    mutationFn: () =>
      adminOrdersService.updateStatus(order.id, {
        status,
        trackingCode: tracking || undefined,
        notes: notes || undefined,
      }),
    onSuccess: () => {
      void qc.invalidateQueries({ queryKey: ['admin', 'orders'] })
      onClose()
    },
  })

  return (
    <div className="fixed inset-0 bg-black/50 z-50 flex items-center justify-center p-4">
      <div className="bg-white w-full max-w-md p-6 space-y-4">
        <div className="flex justify-between items-center">
          <h2 className="font-heading font-bold text-dark">
            Atualizar Pedido #{order.id.slice(0, 8).toUpperCase()}
          </h2>
          <button
            onClick={onClose}
            className="text-slate-400 hover:text-dark text-xl leading-none"
          >
            ×
          </button>
        </div>

        <div>
          <label className="text-sm font-body font-medium text-slate-700 block mb-1">
            Status
          </label>
          <select
            value={status}
            onChange={(e) => setStatus(e.target.value as OrderStatus)}
            className="w-full h-11 px-4 border border-slate-300 bg-white font-body text-slate-900 focus:outline-none focus:ring-2 focus:ring-primary"
          >
            {ALL_STATUSES.map((s) => (
              <option key={s} value={s}>
                {STATUS_LABEL[s]}
              </option>
            ))}
          </select>
        </div>

        <Input
          label="Código de rastreio (opcional)"
          value={tracking}
          onChange={(e) => setTracking(e.target.value)}
          placeholder="BR000000000BR"
        />

        <div>
          <label className="text-sm font-body font-medium text-slate-700 block mb-1">
            Notas internas (opcional)
          </label>
          <textarea
            value={notes}
            onChange={(e) => setNotes(e.target.value)}
            rows={3}
            className="w-full px-4 py-2 border border-slate-300 bg-white font-body text-slate-900 focus:outline-none focus:ring-2 focus:ring-primary resize-none"
            placeholder="Observações sobre o pedido..."
          />
        </div>

        {mutation.isError && (
          <p className="text-sm text-danger">Erro ao atualizar. Tente novamente.</p>
        )}

        <div className="flex gap-3 pt-2">
          <Button variant="secondary" className="flex-1" onClick={onClose}>
            Cancelar
          </Button>
          <Button
            className="flex-1"
            onClick={() => mutation.mutate()}
            disabled={mutation.isPending}
          >
            {mutation.isPending ? 'Salvando...' : 'Salvar'}
          </Button>
        </div>
      </div>
    </div>
  )
}

/* ── Main page ──────────────────────────────────────────────────────── */
export default function OrdersPage() {
  const [page, setPage] = useState(1)
  const [filterStatus, setFilterStatus] = useState<OrderStatus | ''>('')
  const [editingOrder, setEditingOrder] = useState<Order | null>(null)

  const { data, isLoading } = useQuery({
    queryKey: ['admin', 'orders', page, filterStatus],
    queryFn: () =>
      adminOrdersService.getAll(page, 20, filterStatus || undefined),
    staleTime: 15_000,
  })

  return (
    <div>
      <h1 className="font-heading text-2xl font-bold text-dark uppercase tracking-widest mb-6">
        Pedidos
      </h1>

      {/* Filter bar */}
      <div className="flex flex-wrap gap-2 mb-6">
        <button
          onClick={() => { setFilterStatus(''); setPage(1) }}
          className={[
            'px-4 py-2 text-xs font-heading font-semibold uppercase tracking-wider border transition-colors',
            filterStatus === ''
              ? 'bg-dark text-white border-dark'
              : 'bg-white text-slate-600 border-slate-200 hover:border-slate-400',
          ].join(' ')}
        >
          Todos
        </button>
        {ALL_STATUSES.map((s) => (
          <button
            key={s}
            onClick={() => { setFilterStatus(s); setPage(1) }}
            className={[
              'px-4 py-2 text-xs font-heading font-semibold uppercase tracking-wider border transition-colors',
              filterStatus === s
                ? 'bg-dark text-white border-dark'
                : 'bg-white text-slate-600 border-slate-200 hover:border-slate-400',
            ].join(' ')}
          >
            {STATUS_LABEL[s]}
          </button>
        ))}
      </div>

      {/* Table */}
      <div className="bg-white border border-slate-200 overflow-x-auto">
        <table className="w-full text-sm">
          <thead>
            <tr className="border-b border-slate-100 bg-slate-50">
              {['Pedido', 'Cliente', 'Pagamento', 'Total', 'Status', 'Data', ''].map(
                (h) => (
                  <th
                    key={h}
                    className="text-left px-4 py-3 font-heading font-semibold text-xs uppercase tracking-widest text-slate-500"
                  >
                    {h}
                  </th>
                ),
              )}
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
                  Nenhum pedido encontrado.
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
                    <p className="text-xs text-slate-400">{order.customerEmail}</p>
                  </td>
                  <td className="px-4 py-3 text-slate-600">
                    {PAYMENT_LABEL[order.paymentMethod] ?? order.paymentMethod}
                  </td>
                  <td className="px-4 py-3 font-heading font-semibold text-dark">
                    {order.total.toLocaleString('pt-BR', {
                      style: 'currency',
                      currency: 'BRL',
                    })}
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
                      onClick={() => setEditingOrder(order)}
                      className="text-xs font-heading font-semibold text-primary hover:underline"
                    >
                      Editar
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
          <p className="text-sm text-slate-500">
            {data.total} pedido{data.total !== 1 ? 's' : ''}
          </p>
          <div className="flex gap-2">
            <Button
              variant="secondary"
              size="sm"
              onClick={() => setPage((p) => p - 1)}
              disabled={page === 1}
            >
              ← Anterior
            </Button>
            <Button
              variant="secondary"
              size="sm"
              onClick={() => setPage((p) => p + 1)}
              disabled={page >= data.lastPage}
            >
              Próxima →
            </Button>
          </div>
        </div>
      )}

      {editingOrder && (
        <EditStatusModal order={editingOrder} onClose={() => setEditingOrder(null)} />
      )}
    </div>
  )
}
