import { useState } from 'react'
import { useNavigate } from 'react-router-dom'
import { useForm } from 'react-hook-form'
import { zodResolver } from '@hookform/resolvers/zod'
import { z } from 'zod'
import { Input } from '../../components/ui/Input'
import { Button } from '../../components/ui/Button'
import { useLogin, useVerify2FA } from '../../features/auth/hooks/useAuth'

const credentialsSchema = z.object({
  email: z.string().email('E-mail inválido'),
  password: z.string().min(1, 'Senha obrigatória'),
})

const totpSchema = z.object({
  totpCode: z.string().length(6, 'Código deve ter 6 dígitos').regex(/^\d+$/, 'Apenas números'),
})

type CredentialsForm = z.infer<typeof credentialsSchema>
type TotpForm = z.infer<typeof totpSchema>

export default function LoginPage() {
  const navigate = useNavigate()
  const [pendingUserId, setPendingUserId] = useState<string | null>(null)
  const loginMutation = useLogin()
  const verify2faMutation = useVerify2FA()

  const credentialsForm = useForm<CredentialsForm>({
    resolver: zodResolver(credentialsSchema),
  })

  const totpForm = useForm<TotpForm>({
    resolver: zodResolver(totpSchema),
  })

  function handleCredentials(data: CredentialsForm) {
    loginMutation.mutate(data, {
      onSuccess: (response) => {
        if ('requiresTwoFactor' in response && response.requiresTwoFactor) {
          setPendingUserId(response.userId)
        } else {
          navigate('/admin', { replace: true })
        }
      },
    })
  }

  function handleTotp(data: TotpForm) {
    if (!pendingUserId) return
    verify2faMutation.mutate(
      { userId: pendingUserId, totpCode: data.totpCode },
      { onSuccess: () => navigate('/admin', { replace: true }) },
    )
  }

  const loginError = loginMutation.error as Error | null
  const totpError = verify2faMutation.error as Error | null

  return (
    <div className="min-h-screen flex items-center justify-center bg-slate-50 px-4">
      <div className="w-full max-w-sm bg-white rounded-2xl shadow-sm border border-slate-200 p-8">
        <div className="mb-8 text-center">
          <p className="text-xs font-body uppercase tracking-widest text-slate-400 mb-1">Painel Admin</p>
          <h1 className="text-2xl font-heading font-bold text-slate-900">Luxe</h1>
        </div>

        {!pendingUserId ? (
          <form onSubmit={credentialsForm.handleSubmit(handleCredentials)} className="flex flex-col gap-4">
            <Input
              id="email"
              label="E-mail"
              type="email"
              autoComplete="email"
              placeholder="admin@email.com"
              error={credentialsForm.formState.errors.email?.message}
              {...credentialsForm.register('email')}
            />
            <Input
              id="password"
              label="Senha"
              type="password"
              autoComplete="current-password"
              placeholder="••••••••"
              error={
                credentialsForm.formState.errors.password?.message ??
                (loginError ? 'Credenciais inválidas' : undefined)
              }
              {...credentialsForm.register('password')}
            />
            <Button
              type="submit"
              className="w-full mt-2"
              disabled={loginMutation.isPending}
            >
              {loginMutation.isPending ? 'Entrando…' : 'Entrar'}
            </Button>
          </form>
        ) : (
          <form onSubmit={totpForm.handleSubmit(handleTotp)} className="flex flex-col gap-4">
            <p className="text-sm font-body text-slate-600 text-center">
              Digite o código de 6 dígitos do seu autenticador.
            </p>
            <Input
              id="totpCode"
              label="Código 2FA"
              type="text"
              inputMode="numeric"
              maxLength={6}
              autoComplete="one-time-code"
              placeholder="000000"
              error={
                totpForm.formState.errors.totpCode?.message ??
                (totpError ? 'Código inválido' : undefined)
              }
              {...totpForm.register('totpCode')}
            />
            <Button
              type="submit"
              className="w-full mt-2"
              disabled={verify2faMutation.isPending}
            >
              {verify2faMutation.isPending ? 'Verificando…' : 'Verificar'}
            </Button>
            <button
              type="button"
              className="text-xs font-body text-slate-400 hover:text-slate-600 underline mx-auto"
              onClick={() => setPendingUserId(null)}
            >
              Voltar
            </button>
          </form>
        )}
      </div>
    </div>
  )
}
