import { useMutation } from '@tanstack/react-query'
import { useAuthStore } from '../../../store/auth.store'
import { authService } from '../services/auth.service'
import type { LoginPayload, RegisterPayload, AuthUser } from '../types/auth.types'

function parseJwt(token: string): AuthUser | null {
  try {
    const base64 = token.split('.')[1].replace(/-/g, '+').replace(/_/g, '/')
    const json = decodeURIComponent(
      atob(base64)
        .split('')
        .map((c) => '%' + c.charCodeAt(0).toString(16).padStart(2, '0'))
        .join(''),
    )
    const payload = JSON.parse(json) as { sub: string; email: string; role: string }
    return { id: payload.sub, email: payload.email, role: payload.role as AuthUser['role'] }
  } catch {
    return null
  }
}

export function useLogin() {
  const setAuth = useAuthStore((s) => s.setAuth)

  return useMutation({
    mutationFn: (payload: LoginPayload) => authService.login(payload),
    onSuccess: (data) => {
      if ('requiresTwoFactor' in data) return // caller handles 2FA redirect
      const user = parseJwt(data.accessToken)
      if (user) setAuth(data.accessToken, user)
      localStorage.setItem('refreshToken', data.refreshToken)
    },
  })
}

export function useRegister() {
  const setAuth = useAuthStore((s) => s.setAuth)

  return useMutation({
    mutationFn: (payload: RegisterPayload) => authService.register(payload),
    onSuccess: (data) => {
      const user = parseJwt(data.accessToken)
      if (user) setAuth(data.accessToken, user)
      localStorage.setItem('refreshToken', data.refreshToken)
    },
  })
}

export function useLogout() {
  const clearAuth = useAuthStore((s) => s.clearAuth)

  return useMutation({
    mutationFn: () => authService.logout(),
    onSettled: () => {
      clearAuth()
      localStorage.removeItem('refreshToken')
    },
  })
}

export function useVerify2FA() {
  const setAuth = useAuthStore((s) => s.setAuth)

  return useMutation({
    mutationFn: authService.verify2fa,
    onSuccess: (data) => {
      const user = parseJwt(data.accessToken)
      if (user) setAuth(data.accessToken, user)
      localStorage.setItem('refreshToken', data.refreshToken)
    },
  })
}
