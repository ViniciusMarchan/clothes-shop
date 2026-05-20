import { api } from '../../../lib/axios'
import type {
  LoginPayload,
  RegisterPayload,
  AuthResponse,
  TokenPair,
  TwoFactorPayload,
} from '../types/auth.types'

export const authService = {
  login: async (payload: LoginPayload): Promise<AuthResponse> => {
    const { data } = await api.post<AuthResponse>('/auth/login', payload)
    return data
  },

  register: async (payload: RegisterPayload): Promise<TokenPair> => {
    const { data } = await api.post<TokenPair>('/auth/register', payload)
    return data
  },

  verify2fa: async (payload: TwoFactorPayload): Promise<TokenPair> => {
    const { data } = await api.post<TokenPair>('/auth/login/2fa', payload)
    return data
  },

  refresh: async (refreshToken: string): Promise<TokenPair> => {
    const { data } = await api.post<TokenPair>('/auth/refresh', { refreshToken })
    return data
  },

  logout: async (): Promise<void> => {
    await api.post('/auth/logout')
  },
}
