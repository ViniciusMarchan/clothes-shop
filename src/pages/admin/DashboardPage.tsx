import { useQuery } from '@tanstack/react-query'
import { adminOrdersService } from '../../features/orders/services/admin-orders.service'

function KpiCard({
  label,
  value,
  sub,
}: {
  label: string
  value: string
  sub?: string
}) {
  return (
    <div className="bg-white border border-slate-200 p-6">
      <p className="text-xs font-heading font-semibold uppercase tracking-widest text-slate-500 mb-2">
        {label}
      </p>
      <p className="font-heading font-black text-3xl text-dark">{value}</p>
      {sub && <p className="text-xs text-slate-400 mt-1">{sub}</p>}
    </div>
  )
}

export default function DashboardPage() {
  const { data: metrics, isLoading } = useQuery({
    queryKey: ['admin', 'metrics'],
    queryFn: adminOrdersService.getMetrics,
    staleTime: 60_000,
  })

  const fmt = (n: number) =>
    n.toLocaleString('pt-BR', { style: 'currency', currency: 'BRL' })

  return (
    <div>
      <h1 className="font-heading text-2xl font-bold text-dark uppercase tracking-widest mb-8">
        Dashboard
      </h1>

      {/* KPI cards */}
      {isLoading ? (
        <div className="grid grid-cols-2 lg:grid-cols-3 gap-4 mb-8">
          {[...Array(6)].map((_, i) => (
            <div key={i} className="animate-pulse h-28 bg-slate-100 border border-slate-200" />
          ))}
        </div>
      ) : (
        <div className="grid grid-cols-2 lg:grid-cols-3 gap-4 mb-8">
          <KpiCard
            label="Receita Total"
            value={fmt(metrics?.revenue ?? 0)}
          />
          <KpiCard
            label="Receita do Mês"
            value={fmt(metrics?.revenueMonth ?? 0)}
          />
          <KpiCard
            label="Ticket Médio"
            value={fmt(metrics?.averageTicket ?? 0)}
          />
          <KpiCard
            label="Total de Pedidos"
            value={String(metrics?.totalOrders ?? 0)}
          />
          <KpiCard
            label="Pedidos Pagos"
            value={String(metrics?.paidOrders ?? 0)}
          />
          <KpiCard
            label="Pedidos Hoje"
            value={String(metrics?.ordersToday ?? 0)}
          />
        </div>
      )}

      {/* Quick links */}
      <div className="grid grid-cols-2 md:grid-cols-4 gap-4">
        {[
          { label: 'Ver Pedidos', href: '/admin/pedidos' },
          { label: 'Gerenciar Produtos', href: '/admin/produtos' },
          { label: 'Ver Métricas ADS', href: '/admin/ads' },
          { label: 'Configurações', href: '/admin/config' },
        ].map((link) => (
          <a
            key={link.href}
            href={link.href}
            className="block bg-dark text-white text-center py-3 px-4 text-sm font-heading font-semibold hover:bg-dark/90 transition-colors"
          >
            {link.label}
          </a>
        ))}
      </div>
    </div>
  )
}
