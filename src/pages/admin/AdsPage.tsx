import { useState } from 'react'
import { useQuery } from '@tanstack/react-query'
import { adsService, type MetaCampaign, type TikTokCampaign } from '../../features/ads/services/ads.service'

/* ── Helpers ──────────────────────────────────────────────────────────── */
function fmtCurrency(n: number) {
  return n.toLocaleString('pt-BR', { style: 'currency', currency: 'BRL' })
}

function fmtNum(n: number) {
  return n.toLocaleString('pt-BR')
}

function fmtPct(n: number) {
  return `${(n * 100).toFixed(2)}%`
}

/* ── KPI Card ─────────────────────────────────────────────────────────── */
function KpiCard({
  label,
  value,
  sub,
  color = 'dark',
}: {
  label: string
  value: string
  sub?: string
  color?: 'dark' | 'primary' | 'success'
}) {
  const colors = {
    dark: 'text-dark',
    primary: 'text-primary',
    success: 'text-green-700',
  }
  return (
    <div className="bg-white border border-slate-200 p-5">
      <p className="text-xs font-heading font-semibold uppercase tracking-widest text-slate-400 mb-2">
        {label}
      </p>
      <p className={`font-heading font-black text-2xl ${colors[color]}`}>{value}</p>
      {sub && <p className="text-xs text-slate-400 mt-1">{sub}</p>}
    </div>
  )
}

/* ── Campaign table ───────────────────────────────────────────────────── */
function CampaignTable({
  title,
  campaigns,
}: {
  title: string
  campaigns: (MetaCampaign | TikTokCampaign)[]
}) {
  if (!campaigns.length) return null

  return (
    <div className="bg-white border border-slate-200 overflow-x-auto">
      <div className="px-4 py-3 border-b border-slate-100">
        <h3 className="font-heading text-sm font-bold text-dark uppercase tracking-widest">
          {title}
        </h3>
      </div>
      <table className="w-full text-sm">
        <thead>
          <tr className="border-b border-slate-100 bg-slate-50">
            {['Campanha', 'Gasto', 'Impressões', 'Cliques', 'CTR', 'Conversões', 'CPA'].map(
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
          {campaigns.map((c) => (
            <tr key={c.id} className="border-b border-slate-50 hover:bg-slate-50 transition-colors">
              <td className="px-4 py-3">
                <p className="font-body text-dark text-sm font-medium">{c.name}</p>
                <p className="text-xs text-slate-400">{c.status}</p>
              </td>
              <td className="px-4 py-3 font-heading font-semibold text-dark">
                {fmtCurrency(c.spend)}
              </td>
              <td className="px-4 py-3 text-slate-600">{fmtNum(c.impressions)}</td>
              <td className="px-4 py-3 text-slate-600">{fmtNum(c.clicks)}</td>
              <td className="px-4 py-3 text-slate-600">{fmtPct(c.ctr / 100)}</td>
              <td className="px-4 py-3 text-slate-600">{fmtNum(Math.round(c.conversions))}</td>
              <td className="px-4 py-3 font-heading text-dark">
                {c.costPerConversion > 0 ? fmtCurrency(c.costPerConversion) : '—'}
              </td>
            </tr>
          ))}
        </tbody>
      </table>
    </div>
  )
}

/* ── Filters ─────────────────────────────────────────────────────────── */
function defaultDateRange() {
  const end = new Date()
  const start = new Date()
  start.setDate(start.getDate() - 30)
  return {
    inicio: start.toISOString().slice(0, 10),
    fim: end.toISOString().slice(0, 10),
  }
}

/* ── Main page ───────────────────────────────────────────────────────── */
export default function AdsPage() {
  const [filters, setFilters] = useState(defaultDateRange)
  const [inputInicio, setInputInicio] = useState(filters.inicio)
  const [inputFim, setInputFim] = useState(filters.fim)

  const {
    data: resumo,
    isLoading: loadingResumo,
  } = useQuery({
    queryKey: ['admin', 'ads', 'resumo', filters],
    queryFn: () => adsService.getResumo(filters),
    staleTime: 300_000,
  })

  const { data: campanhas, isLoading: loadingCampanhas } = useQuery({
    queryKey: ['admin', 'ads', 'campanhas', filters],
    queryFn: () => adsService.getCampanhas(filters),
    staleTime: 300_000,
  })

  function applyFilters() {
    setFilters({ inicio: inputInicio, fim: inputFim })
  }

  const metaCampanhas = campanhas?.meta ?? []
  const tiktokCampanhas = campanhas?.tiktok ?? []

  // Totais consolidados
  const totalSpend =
    (resumo?.meta?.totalSpend ?? 0) + (resumo?.tiktok?.totalSpend ?? 0)
  const totalImpressions =
    (resumo?.meta?.totalImpressions ?? 0) + (resumo?.tiktok?.totalImpressions ?? 0)
  const totalClicks =
    (resumo?.meta?.totalClicks ?? 0) + (resumo?.tiktok?.totalClicks ?? 0)
  const totalConversions =
    (resumo?.meta?.totalConversions ?? 0) + (resumo?.tiktok?.totalConversions ?? 0)
  const ctr = totalImpressions > 0 ? (totalClicks / totalImpressions) * 100 : 0
  const cpa = totalConversions > 0 ? totalSpend / totalConversions : 0

  return (
    <div className="space-y-6">
      <h1 className="font-heading text-2xl font-bold text-dark uppercase tracking-widest">
        ADS / Métricas
      </h1>

      {/* Filter bar */}
      <div className="flex flex-wrap items-end gap-4 bg-white border border-slate-200 p-4">
        <div>
          <label className="text-xs font-heading font-semibold text-slate-500 uppercase tracking-widest block mb-1">
            Início
          </label>
          <input
            type="date"
            value={inputInicio}
            onChange={(e) => setInputInicio(e.target.value)}
            className="h-9 px-3 border border-slate-300 bg-white text-sm font-body focus:outline-none focus:ring-2 focus:ring-primary"
          />
        </div>
        <div>
          <label className="text-xs font-heading font-semibold text-slate-500 uppercase tracking-widest block mb-1">
            Fim
          </label>
          <input
            type="date"
            value={inputFim}
            onChange={(e) => setInputFim(e.target.value)}
            className="h-9 px-3 border border-slate-300 bg-white text-sm font-body focus:outline-none focus:ring-2 focus:ring-primary"
          />
        </div>
        <button
          onClick={applyFilters}
          className="h-9 px-6 bg-dark text-white text-xs font-heading font-semibold uppercase tracking-widest hover:bg-dark/90 transition-colors"
        >
          Aplicar
        </button>
        <p className="text-xs text-slate-400 font-body self-end pb-1">
          Período: {filters.inicio} → {filters.fim}
        </p>
      </div>

      {/* KPIs consolidados */}
      {loadingResumo ? (
        <div className="grid grid-cols-2 md:grid-cols-3 lg:grid-cols-6 gap-3">
          {[...Array(6)].map((_, i) => (
            <div key={i} className="animate-pulse h-24 bg-slate-100 border border-slate-200" />
          ))}
        </div>
      ) : (
        <>
          <div>
            <h2 className="font-heading text-xs font-bold uppercase tracking-widest text-slate-400 mb-3">
              Resumo Consolidado (Meta + TikTok)
            </h2>
            <div className="grid grid-cols-2 md:grid-cols-3 lg:grid-cols-6 gap-3">
              <KpiCard label="Total Gasto" value={fmtCurrency(totalSpend)} />
              <KpiCard label="Impressões" value={fmtNum(totalImpressions)} />
              <KpiCard label="Cliques" value={fmtNum(totalClicks)} />
              <KpiCard label="CTR" value={`${ctr.toFixed(2)}%`} />
              <KpiCard label="Conversões" value={fmtNum(Math.round(totalConversions))} color="success" />
              <KpiCard label="CPA" value={cpa > 0 ? fmtCurrency(cpa) : '—'} />
            </div>
          </div>

          {/* GA4 */}
          {resumo?.google && (
            <div>
              <h2 className="font-heading text-xs font-bold uppercase tracking-widest text-slate-400 mb-3">
                Google Analytics (GA4)
              </h2>
              <div className="grid grid-cols-2 md:grid-cols-3 lg:grid-cols-6 gap-3">
                <KpiCard label="Sessões" value={fmtNum(resumo.google.sessions)} />
                <KpiCard label="Page Views" value={fmtNum(resumo.google.pageViews)} />
                <KpiCard label="Conversões" value={fmtNum(resumo.google.conversions)} color="success" />
                <KpiCard
                  label="Receita GA4"
                  value={fmtCurrency(resumo.google.revenue)}
                  color="success"
                />
                <KpiCard
                  label="Bounce Rate"
                  value={`${resumo.google.bounceRate.toFixed(1)}%`}
                />
                <KpiCard
                  label="Duração Média"
                  value={`${Math.round(resumo.google.averageSessionDuration)}s`}
                />
              </div>
            </div>
          )}
        </>
      )}

      {/* Tabelas de campanhas */}
      {loadingCampanhas ? (
        <div className="animate-pulse h-40 bg-slate-100 border border-slate-200" />
      ) : (
        <>
          <CampaignTable title="Campanhas Meta ADS" campaigns={metaCampanhas} />
          <CampaignTable title="Campanhas TikTok ADS" campaigns={tiktokCampanhas} />
          {metaCampanhas.length === 0 && tiktokCampanhas.length === 0 && (
            <div className="bg-white border border-slate-200 px-6 py-12 text-center">
              <p className="text-slate-400 font-body text-sm">
                Nenhuma campanha encontrada no período selecionado.
              </p>
              <p className="text-slate-300 font-body text-xs mt-1">
                Configure as variáveis de ambiente META_ADS_TOKEN, TIKTOK_ADS_TOKEN e reinicie o servidor.
              </p>
            </div>
          )}
        </>
      )}
    </div>
  )
}
