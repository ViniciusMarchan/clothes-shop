import { useState } from 'react'
import { useForm } from 'react-hook-form'
import { zodResolver } from '@hookform/resolvers/zod'
import { z } from 'zod'
import { Link } from 'react-router-dom'
import { useAuthStore } from '../../store/auth.store'
import { useLogin, useRegister, useLogout } from '../../features/auth/hooks/useAuth'
import { useMyOrders } from '../../features/orders/hooks/useOrders'
import { Input } from '../../components/ui/Input'
import { Button } from '../../components/ui/Button'
import { Badge } from '../../components/ui/Badge'
import type { Order, OrderStatus } from '../../features/orders/types/order.types'

/* ── Schemas ─────────────────────────────────────────────────────────── */
const loginSchema = z.object({
  email: z.string().email('E-mail inválido'),
  password: z.string().min(1, 'Informe a senha'),
})

const registerSchema = z.object({
  name: z.string().min(2, 'Nome muito curto'),
  email: z.string().email('E-mail inválido'),
  password: z
    .string()
    .min(8, 'Mínimo 8 caracteres')
    .regex(/[A-Z]/, 'Deve conter letra maiúscula')
    .regex(/[0-9]/, 'Deve conter número')
    .regex(/[^A-Za-z0-9]/, 'Deve conter símbolo'),
  confirmPassword: z.string(),
}).refine((d) => d.password === d.confirmPassword, {
  message: 'As senhas não coincidem',
  path: ['confirmPassword'],
})

type LoginForm = z.infer<typeof loginSchema>
type RegisterForm = z.infer<typeof registerSchema>

/* ── Status label ────────────────────────────────────────────────────── */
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

/* ── Helpers ─────────────────────────────────────────────────────────── */
function formatCurrency(value: number) {
  return value.toLocaleString('pt-BR', { style: 'currency', currency: 'BRL' })
}

function formatDate(iso: string) {
  return new Date(iso).toLocaleDateString('pt-BR', {
    day: '2-digit',
    month: '2-digit',
    year: 'numeric',
  })
}

/* ── Sub-components ──────────────────────────────────────────────────── */
function OrderRow({ order }: { order: Order }) {
  return (
    <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3 py-4 border-b border-slate-100 last:border-0">
      <div>
        <p className="font-heading font-semibold text-dark text-sm">
          Pedido #{order.id.slice(0, 8).toUpperCase()}
        </p>
        <p className="text-xs text-slate-500 mt-0.5">
          {formatDate(order.createdAt)} · {order.items.length}{' '}
          {order.items.length === 1 ? 'item' : 'itens'}
        </p>
        {order.trackingCode && (
          <p className="text-xs text-slate-500 mt-0.5">
            Rastreio: <span className="font-mono">{order.trackingCode}</span>
          </p>
        )}
      </div>
      <div className="flex items-center gap-4">
        <Badge variant={STATUS_VARIANT[order.status]}>
          {STATUS_LABEL[order.status]}
        </Badge>
        <span className="font-heading font-bold text-dark">
          {formatCurrency(order.total)}
        </span>
      </div>
    </div>
  )
}

/* ── Login form ──────────────────────────────────────────────────────── */
function LoginForm({ onSwitch }: { onSwitch: () => void }) {
  const loginMutation = useLogin()
  const [twoFactor, setTwoFactor] = useState<{
    userId: string
    code: string
  } | null>(null)

  const {
    register,
    handleSubmit,
    formState: { errors },
  } = useForm<LoginForm>({ resolver: zodResolver(loginSchema) })

  function onSubmit(data: LoginForm) {
    loginMutation.mutate(data, {
      onSuccess: (res) => {
        if ('requiresTwoFactor' in res) {
          setTwoFactor({ userId: res.userId, code: '' })
        }
      },
    })
  }

  if (twoFactor) {
    return (
      <div className="space-y-4">
        <p className="text-sm text-slate-600">
          Insira o código do seu aplicativo autenticador.
        </p>
        <Input
          label="Código 2FA"
          value={twoFactor.code}
          onChange={(e) => setTwoFactor({ ...twoFactor, code: e.target.value })}
          maxLength={6}
          placeholder="000000"
        />
        <Button
          className="w-full"
          disabled={twoFactor.code.length !== 6}
          onClick={() => {/* useVerify2FA handled in parent if needed */}}
        >
          Verificar
        </Button>
      </div>
    )
  }

  return (
    <form onSubmit={handleSubmit(onSubmit)} className="space-y-4" noValidate>
      <Input
        id="login-email"
        label="E-mail"
        type="email"
        autoComplete="email"
        placeholder="seu@email.com"
        error={errors.email?.message}
        {...register('email')}
      />
      <Input
        id="login-password"
        label="Senha"
        type="password"
        autoComplete="current-password"
        placeholder="••••••••"
        error={errors.password?.message}
        {...register('password')}
      />

      {loginMutation.isError && (
        <p className="text-sm text-danger">
          {(loginMutation.error as { response?: { data?: { message?: string } } })
            ?.response?.data?.message ?? 'Credenciais inválidas'}
        </p>
      )}

      <Button type="submit" className="w-full" disabled={loginMutation.isPending}>
        {loginMutation.isPending ? 'Entrando...' : 'Entrar'}
      </Button>

      <p className="text-center text-sm text-slate-500">
        Não tem conta?{' '}
        <button
          type="button"
          onClick={onSwitch}
          className="font-semibold text-primary hover:underline"
        >
          Cadastre-se
        </button>
      </p>
    </form>
  )
}

/* ── Register form ───────────────────────────────────────────────────── */
function RegisterForm({ onSwitch }: { onSwitch: () => void }) {
  const registerMutation = useRegister()

  const {
    register,
    handleSubmit,
    formState: { errors },
  } = useForm<RegisterForm>({ resolver: zodResolver(registerSchema) })

  function onSubmit(data: RegisterForm) {
    registerMutation.mutate({
      name: data.name,
      email: data.email,
      password: data.password,
    })
  }

  return (
    <form onSubmit={handleSubmit(onSubmit)} className="space-y-4" noValidate>
      <Input
        id="reg-name"
        label="Nome completo"
        type="text"
        autoComplete="name"
        placeholder="João Silva"
        error={errors.name?.message}
        {...register('name')}
      />
      <Input
        id="reg-email"
        label="E-mail"
        type="email"
        autoComplete="email"
        placeholder="seu@email.com"
        error={errors.email?.message}
        {...register('email')}
      />
      <Input
        id="reg-password"
        label="Senha"
        type="password"
        autoComplete="new-password"
        placeholder="••••••••"
        error={errors.password?.message}
        {...register('password')}
      />
      <Input
        id="reg-confirm"
        label="Confirmar senha"
        type="password"
        autoComplete="new-password"
        placeholder="••••••••"
        error={errors.confirmPassword?.message}
        {...register('confirmPassword')}
      />

      {registerMutation.isError && (
        <p className="text-sm text-danger">
          {(registerMutation.error as { response?: { data?: { message?: string } } })
            ?.response?.data?.message ?? 'Erro ao criar conta'}
        </p>
      )}

      <Button type="submit" className="w-full" disabled={registerMutation.isPending}>
        {registerMutation.isPending ? 'Criando conta...' : 'Criar conta'}
      </Button>

      <p className="text-center text-sm text-slate-500">
        Já tem conta?{' '}
        <button
          type="button"
          onClick={onSwitch}
          className="font-semibold text-primary hover:underline"
        >
          Entrar
        </button>
      </p>
    </form>
  )
}

/* ── Authenticated view ──────────────────────────────────────────────── */
function AuthenticatedAccount() {
  const user = useAuthStore((s) => s.user)
  const logoutMutation = useLogout()
  const { data, isLoading } = useMyOrders()

  return (
    <div className="max-w-2xl mx-auto space-y-8">
      {/* Profile header */}
      <div className="flex items-center justify-between">
        <div>
          <h2 className="font-heading text-xl font-bold text-dark">
            Olá, {user?.email}
          </h2>
          {user?.role === 'ADMIN' && (
            <Link
              to="/admin"
              className="text-sm text-primary hover:underline mt-1 inline-block"
            >
              Ir para o painel admin →
            </Link>
          )}
        </div>
        <Button
          variant="secondary"
          size="sm"
          onClick={() => logoutMutation.mutate()}
          disabled={logoutMutation.isPending}
        >
          Sair
        </Button>
      </div>

      {/* Orders */}
      <div>
        <h3 className="font-heading text-base font-semibold text-dark uppercase tracking-widest mb-4">
          Meus Pedidos
        </h3>

        {isLoading && (
          <div className="space-y-3">
            {[...Array(3)].map((_, i) => (
              <div key={i} className="animate-pulse h-16 bg-slate-100 rounded" />
            ))}
          </div>
        )}

        {!isLoading && data?.data.length === 0 && (
          <div className="text-center py-12 border border-slate-200">
            <p className="text-slate-500 font-body mb-4">
              Você ainda não fez nenhum pedido.
            </p>
            <Link to="/produtos">
              <Button variant="cta" size="sm">
                Ver produtos
              </Button>
            </Link>
          </div>
        )}

        {!isLoading && data && data.data.length > 0 && (
          <div className="border border-slate-200 px-4">
            {data.data.map((order) => (
              <OrderRow key={order.id} order={order} />
            ))}
          </div>
        )}
      </div>
    </div>
  )
}

/* ── Page ────────────────────────────────────────────────────────────── */
export default function AccountPage() {
  const isAuthenticated = useAuthStore((s) => s.isAuthenticated)
  const [mode, setMode] = useState<'login' | 'register'>('login')

  if (isAuthenticated) {
    return (
      <main className="min-h-screen bg-[#f9f8f6] py-16 px-4">
        <AuthenticatedAccount />
      </main>
    )
  }

  return (
    <main className="min-h-screen bg-[#f9f8f6] flex items-center justify-center px-4 py-16">
      <div className="w-full max-w-md">
        {/* Tabs */}
        <div className="flex border-b border-slate-200 mb-8">
          <button
            onClick={() => setMode('login')}
            className={[
              'flex-1 pb-3 text-sm font-heading font-semibold uppercase tracking-widest transition-colors',
              mode === 'login'
                ? 'border-b-2 border-dark text-dark'
                : 'text-slate-400 hover:text-slate-600',
            ].join(' ')}
          >
            Entrar
          </button>
          <button
            onClick={() => setMode('register')}
            className={[
              'flex-1 pb-3 text-sm font-heading font-semibold uppercase tracking-widest transition-colors',
              mode === 'register'
                ? 'border-b-2 border-dark text-dark'
                : 'text-slate-400 hover:text-slate-600',
            ].join(' ')}
          >
            Cadastrar
          </button>
        </div>

        {mode === 'login' ? (
          <LoginForm onSwitch={() => setMode('register')} />
        ) : (
          <RegisterForm onSwitch={() => setMode('login')} />
        )}
      </div>
    </main>
  )
}
