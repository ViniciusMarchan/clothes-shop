import { useState } from 'react'
import { useParams, useNavigate } from 'react-router-dom'
import { useQuery } from '@tanstack/react-query'
import { api } from '../../lib/axios'
import { Input } from '../../components/ui/Input'
import { Button } from '../../components/ui/Button'

async function fetchTracking(code: string): Promise<Record<string, unknown>> {
  const { data } = await api.get<Record<string, unknown>>(`/shipping/track/${code}`)
  return data
}

export default function TrackingPage() {
  const { codigo } = useParams<{ codigo?: string }>()
  const navigate = useNavigate()
  const [input, setInput] = useState(codigo ?? '')
  const [trackingCode, setTrackingCode] = useState(codigo ?? '')

  const { data, isLoading, isError, error } = useQuery({
    queryKey: ['tracking', trackingCode],
    queryFn: () => fetchTracking(trackingCode),
    enabled: !!trackingCode,
    retry: false,
    staleTime: 60_000,
  })

  function handleSubmit(e: React.FormEvent) {
    e.preventDefault()
    const code = input.trim().toUpperCase()
    if (!code) return
    setTrackingCode(code)
    navigate(`/rastrear/${code}`, { replace: true })
  }

  const events = data?.events as { date?: string; status?: string; location?: string }[] | undefined

  return (
    <main className="min-h-screen bg-[#f9f8f6] py-16 px-4">
      <div className="max-w-xl mx-auto">
        <h1 className="font-heading text-2xl font-bold text-dark uppercase tracking-widest mb-2">
          Rastrear Pedido
        </h1>
        <p className="text-sm font-body text-slate-500 mb-8">
          Insira o código de rastreio dos Correios para acompanhar seu pedido.
        </p>

        {/* Formulário */}
        <form onSubmit={handleSubmit} className="flex gap-2 mb-8">
          <div className="flex-1">
            <Input
              value={input}
              onChange={(e) => setInput(e.target.value.toUpperCase())}
              placeholder="BR000000000BR"
              className="font-mono"
            />
          </div>
          <Button type="submit" disabled={!input.trim()}>
            Rastrear
          </Button>
        </form>

        {/* Resultado */}
        {isLoading && (
          <div className="space-y-3">
            {[...Array(4)].map((_, i) => (
              <div key={i} className="animate-pulse h-14 bg-slate-200 rounded" />
            ))}
          </div>
        )}

        {isError && (
          <div className="bg-white border border-slate-200 p-6 text-center">
            <p className="font-heading text-dark font-semibold mb-1">Código não encontrado</p>
            <p className="text-sm font-body text-slate-500">
              Verifique o código e tente novamente. Pode levar até 24h para aparecer no sistema.
            </p>
            {(error as { response?: { data?: { message?: string } } })?.response?.data?.message && (
              <p className="text-xs text-danger mt-2">
                {(error as { response?: { data?: { message?: string } } }).response?.data?.message}
              </p>
            )}
          </div>
        )}

        {data && !isError && (
          <div className="bg-white border border-slate-200 p-6">
            <div className="flex items-center justify-between mb-6">
              <div>
                <p className="font-heading text-xs font-bold uppercase tracking-widest text-slate-400 mb-1">
                  Código de Rastreio
                </p>
                <p className="font-mono font-semibold text-dark">{trackingCode}</p>
              </div>
              {!!data.status && (
                <span className="px-3 py-1.5 bg-dark text-white text-xs font-heading font-semibold uppercase tracking-wider">
                  {String(data.status)}
                </span>
              )}
            </div>

            {events && events.length > 0 ? (
              <div className="relative">
                <div className="absolute left-3 top-2 bottom-2 w-px bg-slate-200" />
                <div className="space-y-4">
                  {events.map((event, i) => (
                    <div key={i} className="flex gap-4">
                      <div className="relative z-10 w-6 h-6 flex-shrink-0 flex items-center justify-center">
                        <div
                          className={[
                            'w-2.5 h-2.5 rounded-full',
                            i === 0 ? 'bg-dark' : 'bg-slate-300',
                          ].join(' ')}
                        />
                      </div>
                      <div className="flex-1 pb-1">
                        <p className="text-sm font-body font-medium text-dark">
                          {event.status ?? 'Status desconhecido'}
                        </p>
                        {event.location && (
                          <p className="text-xs text-slate-500">{event.location}</p>
                        )}
                        {event.date && (
                          <p className="text-xs text-slate-400 mt-0.5">{event.date}</p>
                        )}
                      </div>
                    </div>
                  ))}
                </div>
              </div>
            ) : (
              <div className="text-center py-6">
                <p className="text-sm text-slate-500 font-body">
                  O objeto foi postado e aguarda movimentação.
                </p>
                <p className="text-xs text-slate-400 mt-1">
                  As atualizações podem levar algumas horas.
                </p>
              </div>
            )}
          </div>
        )}

        {!trackingCode && (
          <div className="border border-dashed border-slate-300 p-8 text-center">
            <p className="text-sm text-slate-400 font-body">
              Digite o código de rastreio acima para começar.
            </p>
          </div>
        )}
      </div>
    </main>
  )
}
