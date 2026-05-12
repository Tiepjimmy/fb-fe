import { apiClient } from '@/lib/api-client'

export interface LoginRequest {
  email: string
  password: string
}

export interface AuthUser {
  id: number
  email?: string | null
  role?: string | null
  roleCode?: string | null
  status: string
}

export interface LoginResponse {
  statusCode: string
  message: string
  data: {
    status: string
    accessToken: string
    user: AuthUser
  }
}

export interface RefreshTokenResponse {
  accessToken: string
}

export async function login(data: LoginRequest): Promise<LoginResponse['data']> {
  const res = await apiClient.post<LoginResponse>('/auth/login', data)
  return res.data.data
}

export async function logout(): Promise<void> {
  await apiClient.post('/auth/logout')
}

export async function refreshToken(): Promise<RefreshTokenResponse> {
  const res = await apiClient.post<RefreshTokenResponse>('/auth/refresh-token')
  return res.data
}

export async function getCurrentUser(): Promise<AuthUser> {
  const res = await apiClient.get<AuthUser>('/auth/me')
  return res.data
}
