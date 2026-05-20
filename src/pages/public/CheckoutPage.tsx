import { useState, useEffect } from 'react'
import { useNavigate, Link } from 'react-router-dom'
import { useForm } from 'react-hook-form'
import { zodResolver } from '@hookform/resolvers/zod'
import { z } from 'zod'
import { useMutation } from '@tanstack/react-query'
import { useCartStore } from '../../store/cart.store'
import { useAuthStore } from '../../store/auth.store'
import { ordersService } from '../../features/orders/services/orders.service'
import { Input } from '../../components/ui/Input'
import { Button } from '../../components/ui/Button'
import type { PaymentMethod } from '../../features/orders/types/order.types'

/* ── Schemas ─────────────────────────────────────────────────────────── */
const identificationSchema = z.object({
  customerName: z.string().min(3, 'Nome muito curto'),
  customerEmail: z.string().email('E-mail inválido'),
  customerPhone: z
    .string()
    .min(10, 'Telefone inválido')
    .regex(/^[\d\s()\-+]+$/, 'Formato inválido'),
  customerCpf: z
    .string()
    .min(11, 'CPF inválido')
    .regex(/^\d{3}\.?\d{3}\.?\d{3}-?\d{2}$/, 'CPF inválido'),
})

const deliverySchema = z.object({
  addressZipCode: z
    .string()
    .min(8, 'CEP inválido')
    .regex(/^\d{5}-?\d{3}$/, 'CEP inválido'),
  addressStreet: z.string().min(3, 'Endereço obrigatório'),
  addressNumber: z.string().min(1, 'Número obrigatório'),
  addressComplement: z.string().optional(),
  addressNeighborhood: z.string().min(2, 'Bairro obrigatório'),
  addressCity: z.string().min(2, 'Cidade obrigatória'),
  addressState: z.string().length(2, 'Use a sigla do estado (ex: SP)'),
  shippingOption: z.enum(['PAC', 'SEDEX']),
})

const paymentSchema = z.object({
  paymentMethod: z.enum(['CARTAO', 'PIX', 'BOLETO']),
})

type IdentificationForm = z.infer<typeof identificationSchema>
type DeliveryForm = z.infer<typeof deliverySchema>
type PaymentForm = z.infer<typeof paymentSchema>

/* ── Constants ───────────────────────────────────────────────────────── */
const SHIPPING_COSTS: Record<string, number> = {
  PAC: 19.9,
  SEDEX: 34.9,
}

const PAYMENT_LABELS: Record<string, string> = {
  CARTAO: 'Cartão de Crédito',
  PIX: 'PIX',
  BOLETO: 'Boleto Bancário',
}

const STEPS = ['Identificação', 'Entrega', 'Pagamento']

/* ── Step indicator ──────────────────────────────────────────────────── */
function StepBar({ current }: { current: number }) {
  return (
    <div className="flex items-center gap-0 mb-10">
      {STEPS.map((label, i) => {
        const isCompleted = i < current
        const isActive = i === current
        return (
          <div key={label} className="flex items-center flex-1">
            <div className="flex flex-col items-center gap-1.5">
              <div
                className={[
                  'w-8 h-8 flex items-center justify-center text-sm font-heading font-bold transition-colors',
                  isCompleted
                    ? 'bg-dark text-white'
                    : isActive
                      ? 'border-2 border-dark text-dark'
                      : 'border-2 border-slate-300 text-slate-400',
                ].join(' ')}
              >
                {isCompleted ? '✓' : i + 1}
              </div>
              <span
                className={[
                  'text-xs font-body uppercase tracking-wider whitespace-nowrap',
                  isActive ? 'text-dark font-semibold' : 'text-slate-400',
                ].join(' ')}
              >
                {label}
              </span>
            </div>
            {i < STEPS.length - 1 && (
              <div
                className={[
                  'flex-1 h-px mx-2 mt-[-12px]',
                  isCompleted ? 'bg-dark' : 'bg-slate-200',
                ].join(' ')}
              />
            )}
          </div>
        )
      })}
    </div>
  )
}

/* ── Order summary sidebar ───────────────────────────────────────────── */
function OrderSummary({
  shippingCost,
  paymentLabel,
}: {
  shippingCost: number
  paymentLabel?: string
}) {
  const items = useCartStore((s) => s.items)
  const subtotal = useCartStore((s) => s.total())
  const total = subtotal + shippingCost

  return (
    <div className="bg-white border border-slate-200 p-6 space-y-4">
      <h3 className="font-heading text-sm font-bold uppercase tracking-widest text-dark">
        Resumo do Pedido
      </h3>

      <div className="space-y-3 max-h-52 overflow-y-auto pr-1">
        {items.map((item) => (
          <div key={item.productId} className="flex gap-3">
            <div className="w-12 h-12 bg-slate-100 flex-shrink-0 overflow-hidden">
              {item.image && (
                <img
                  src={item.image}
                  alt={item.name}
                  className="w-full h-full object-cover"
                />
              )}
            </div>
            <div className="flex-1 min-w-0">
              <p className="text-sm font-body text-dark line-clamp-2 leading-snug">
                {item.name}
              </p>
              <p className="text-xs text-slate-500 mt-0.5">Qtd: {item.quantity}</p>
            </div>
            <p className="text-sm font-heading font-semibold text-dark whitespace-nowrap">
              {(item.price * item.quantity).toLocaleString('pt-BR', {
                style: 'currency',
                currency: 'BRL',
              })}
            </p>
          </div>
        ))}
      </div>

      <div className="border-t border-slate-100 pt-4 space-y-2">
        <div className="flex justify-between text-sm text-slate-600">
          <span>Subtotal</span>
          <span>
            {subtotal.toLocaleString('pt-BR', { style: 'currency', currency: 'BRL' })}
          </span>
        </div>
        <div className="flex justify-between text-sm text-slate-600">
          <span>Frete</span>
          <span>
            {shippingCost === 0
              ? '— selecione na etapa 2'
              : shippingCost.toLocaleString('pt-BR', {
                  style: 'currency',
                  currency: 'BRL',
                })}
          </span>
        </div>
        {paymentLabel && (
          <div className="flex justify-between text-sm text-slate-600">
            <span>Pagamento</span>
            <span>{paymentLabel}</span>
          </div>
        )}
        <div className="flex justify-between font-heading font-bold text-dark text-base pt-2 border-t border-slate-100">
          <span>Total</span>
          <span>
            {total.toLocaleString('pt-BR', { style: 'currency', currency: 'BRL' })}
          </span>
        </div>
      </div>
    </div>
  )
}

/* ── Main page ───────────────────────────────────────────────────────── */
export default function CheckoutPage() {
  const navigate = useNavigate()
  const items = useCartStore((s) => s.items)
  const clearCart = useCartStore((s) => s.clearCart)
  const user = useAuthStore((s) => s.user)

  const [step, setStep] = useState(0)
  const [identData, setIdentData] = useState<IdentificationForm | null>(null)
  const [deliveryData, setDeliveryData] = useState<DeliveryForm | null>(null)
  const [shippingCost, setShippingCost] = useState(0)
  const [paymentLabel, setPaymentLabel] = useState<string>()

  useEffect(() => {
    if (items.length === 0) navigate('/carrinho', { replace: true })
  }, [items.length, navigate])

  /* ── Step 1 ─ Identification ── */
  const {
    register: r1,
    handleSubmit: hs1,
    formState: { errors: e1 },
    setValue: sv1,
  } = useForm<IdentificationForm>({
    resolver: zodResolver(identificationSchema),
  })

  useEffect(() => {
    if (user) sv1('customerEmail', user.email)
  }, [user, sv1])

  /* ── Step 2 ─ Delivery ── */
  const {
    register: r2,
    handleSubmit: hs2,
    watch: w2,
    formState: { errors: e2 },
  } = useForm<DeliveryForm>({
    resolver: zodResolver(deliverySchema),
    defaultValues: { shippingOption: 'PAC' },
  })
  const selectedShipping = w2('shippingOption')

  /* ── Step 3 ─ Payment ── */
  const {
    register: r3,
    handleSubmit: hs3,
    watch: w3,
    formState: { errors: e3 },
  } = useForm<PaymentForm>({
    resolver: zodResolver(paymentSchema),
    defaultValues: { paymentMethod: 'PIX' },
  })
  const selectedPayment = w3('paymentMethod')

  /* ── Create order mutation ── */
  const createOrder = useMutation({
    mutationFn: ordersService.create,
    onSuccess: (order) => {
      clearCart()
      navigate(`/pedido/${order.id}`, { replace: true })
    },
  })

  function onIdent(data: IdentificationForm) {
    setIdentData(data)
    setStep(1)
  }

  function onDelivery(data: DeliveryForm) {
    setDeliveryData(data)
    setShippingCost(SHIPPING_COSTS[data.shippingOption])
    setStep(2)
  }

  function onPayment(data: PaymentForm) {
    if (!identData || !deliveryData) return
    setPaymentLabel(PAYMENT_LABELS[data.paymentMethod])

    createOrder.mutate({
      items: items.map((i) => ({
        productId: i.productId,
        productName: i.name,
        productSlug: i.slug,
        productImage: i.image,
        unitPrice: i.price,
        quantity: i.quantity,
      })),
      customerName: identData.customerName,
      customerEmail: identData.customerEmail,
      customerPhone: identData.customerPhone,
      customerCpf: identData.customerCpf,
      addressZipCode: deliveryData.addressZipCode,
      addressStreet: deliveryData.addressStreet,
      addressNumber: deliveryData.addressNumber,
      addressComplement: deliveryData.addressComplement,
      addressNeighborhood: deliveryData.addressNeighborhood,
      addressCity: deliveryData.addressCity,
      addressState: deliveryData.addressState,
      shippingCost: SHIPPING_COSTS[deliveryData.shippingOption],
      paymentMethod: data.paymentMethod as PaymentMethod,
    })
  }

  if (items.length === 0) return null

  return (
    <main className="min-h-screen bg-[#f9f8f6] py-12 px-4">
      <div className="max-w-5xl mx-auto">
        <div className="mb-8 flex items-center gap-6">
          <Link
            to="/carrinho"
            className="text-sm text-slate-500 hover:text-dark transition-colors"
          >
            ← Voltar ao carrinho
          </Link>
          <h1 className="font-heading text-2xl font-bold text-dark uppercase tracking-widest">
            Finalizar Pedido
          </h1>
        </div>

        <div className="flex flex-col lg:flex-row gap-8">
          {/* Forms column */}
          <div className="flex-1">
            <StepBar current={step} />

            {/* Step 1 — Identification */}
            {step === 0 && (
              <form onSubmit={hs1(onIdent)} className="space-y-4" noValidate>
                <Input
                  id="cust-name"
                  label="Nome completo"
                  placeholder="João Silva"
                  error={e1.customerName?.message}
                  {...r1('customerName')}
                />
                <Input
                  id="cust-email"
                  label="E-mail"
                  type="email"
                  placeholder="seu@email.com"
                  error={e1.customerEmail?.message}
                  {...r1('customerEmail')}
                />
                <div className="grid grid-cols-2 gap-4">
                  <Input
                    id="cust-phone"
                    label="Telefone"
                    placeholder="(11) 99999-9999"
                    error={e1.customerPhone?.message}
                    {...r1('customerPhone')}
                  />
                  <Input
                    id="cust-cpf"
                    label="CPF"
                    placeholder="000.000.000-00"
                    error={e1.customerCpf?.message}
                    {...r1('customerCpf')}
                  />
                </div>
                <Button type="submit" className="w-full mt-2">
                  Continuar para Entrega →
                </Button>
              </form>
            )}

            {/* Step 2 — Delivery */}
            {step === 1 && (
              <form onSubmit={hs2(onDelivery)} className="space-y-4" noValidate>
                <Input
                  id="zip"
                  label="CEP"
                  placeholder="00000-000"
                  error={e2.addressZipCode?.message}
                  {...r2('addressZipCode')}
                />
                <Input
                  id="street"
                  label="Endereço"
                  placeholder="Rua, Avenida..."
                  error={e2.addressStreet?.message}
                  {...r2('addressStreet')}
                />
                <div className="grid grid-cols-2 gap-4">
                  <Input
                    id="number"
                    label="Número"
                    placeholder="123"
                    error={e2.addressNumber?.message}
                    {...r2('addressNumber')}
                  />
                  <Input
                    id="complement"
                    label="Complemento"
                    placeholder="Apto 4B (opcional)"
                    {...r2('addressComplement')}
                  />
                </div>
                <Input
                  id="neighborhood"
                  label="Bairro"
                  placeholder="Centro"
                  error={e2.addressNeighborhood?.message}
                  {...r2('addressNeighborhood')}
                />
                <div className="grid grid-cols-2 gap-4">
                  <Input
                    id="city"
                    label="Cidade"
                    placeholder="São Paulo"
                    error={e2.addressCity?.message}
                    {...r2('addressCity')}
                  />
                  <Input
                    id="state"
                    label="Estado"
                    placeholder="SP"
                    maxLength={2}
                    error={e2.addressState?.message}
                    {...r2('addressState')}
                  />
                </div>

                {/* Shipping options */}
                <div>
                  <p className="text-sm font-body font-medium text-slate-700 mb-2">
                    Opção de frete
                  </p>
                  <div className="space-y-2">
                    {(['PAC', 'SEDEX'] as const).map((opt) => (
                      <label
                        key={opt}
                        className={[
                          'flex items-center justify-between p-4 border cursor-pointer transition-colors',
                          selectedShipping === opt
                            ? 'border-dark bg-white'
                            : 'border-slate-200 bg-white hover:border-slate-400',
                        ].join(' ')}
                      >
                        <div className="flex items-center gap-3">
                          <input
                            type="radio"
                            value={opt}
                            {...r2('shippingOption')}
                            className="accent-dark"
                          />
                          <div>
                            <p className="font-heading font-semibold text-dark text-sm">
                              {opt}
                            </p>
                            <p className="text-xs text-slate-500">
                              {opt === 'PAC' ? '7–10 dias úteis' : '2–5 dias úteis'}
                            </p>
                          </div>
                        </div>
                        <span className="font-heading font-bold text-dark">
                          {SHIPPING_COSTS[opt].toLocaleString('pt-BR', {
                            style: 'currency',
                            currency: 'BRL',
                          })}
                        </span>
                      </label>
                    ))}
                  </div>
                </div>

                <div className="flex gap-3 mt-2">
                  <Button
                    type="button"
                    variant="secondary"
                    className="flex-1"
                    onClick={() => setStep(0)}
                  >
                    ← Voltar
                  </Button>
                  <Button type="submit" className="flex-1">
                    Continuar para Pagamento →
                  </Button>
                </div>
              </form>
            )}

            {/* Step 3 — Payment */}
            {step === 2 && (
              <form onSubmit={hs3(onPayment)} className="space-y-4" noValidate>
                <div>
                  <p className="text-sm font-body font-medium text-slate-700 mb-2">
                    Forma de pagamento
                  </p>
                  <div className="space-y-2">
                    {(['PIX', 'BOLETO', 'CARTAO'] as const).map((method) => (
                      <label
                        key={method}
                        className={[
                          'flex items-center gap-3 p-4 border cursor-pointer transition-colors',
                          selectedPayment === method
                            ? 'border-dark bg-white'
                            : 'border-slate-200 bg-white hover:border-slate-400',
                        ].join(' ')}
                      >
                        <input
                          type="radio"
                          value={method}
                          {...r3('paymentMethod')}
                          className="accent-dark"
                        />
                        <div>
                          <p className="font-heading font-semibold text-dark text-sm">
                            {PAYMENT_LABELS[method]}
                          </p>
                          {method === 'PIX' && (
                            <p className="text-xs text-slate-500">
                              5% de desconto · Aprovação imediata
                            </p>
                          )}
                          {method === 'BOLETO' && (
                            <p className="text-xs text-slate-500">
                              Vencimento em 3 dias úteis
                            </p>
                          )}
                          {method === 'CARTAO' && (
                            <p className="text-xs text-slate-500">Até 12x sem juros</p>
                          )}
                        </div>
                      </label>
                    ))}
                  </div>
                  {e3.paymentMethod && (
                    <p className="text-xs text-danger mt-1" role="alert">
                      {e3.paymentMethod.message}
                    </p>
                  )}
                </div>

                {createOrder.isError && (
                  <p className="text-sm text-danger">
                    Erro ao processar pedido. Tente novamente.
                  </p>
                )}

                <div className="flex gap-3 mt-2">
                  <Button
                    type="button"
                    variant="secondary"
                    className="flex-1"
                    onClick={() => setStep(1)}
                  >
                    ← Voltar
                  </Button>
                  <Button
                    type="submit"
                    variant="cta"
                    className="flex-1"
                    disabled={createOrder.isPending}
                  >
                    {createOrder.isPending ? 'Processando...' : 'Confirmar Pedido'}
                  </Button>
                </div>
              </form>
            )}
          </div>

          {/* Summary sidebar */}
          <div className="lg:w-80 flex-shrink-0">
            <OrderSummary shippingCost={shippingCost} paymentLabel={paymentLabel} />
          </div>
        </div>
      </div>
    </main>
  )
}
