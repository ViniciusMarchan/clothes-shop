export interface LoginPayload {
  email: string
  password: string
}

export interface RegisterPayload {
  name: string
  email: string
  password: string
}

export interface TokenPair {
  accessToken: string
  refreshToken: string
}

export interface TwoFactorPayload {
  userId: string
  totpCode: string
}

export interface LoginResponse extends TokenPair {}

export interface LoginRequires2FA {
  requiresTwoFactor: true
  userId: string
}

export type AuthResponse = LoginResponse | LoginRequires2FA

export interface AuthUser {
  id: string
  email: string
  role: 'CUSTOMER' | 'ADMIN'
  name?: string
}
