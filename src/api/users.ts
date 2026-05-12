import { apiClient } from '@/lib/api-client'
import { type User } from '@/features/users/data/schema'

// ── Request / Response types ─────────────────────────────────────────────────

export interface GetUsersParams {
  page?: number
  pageSize?: number
  filter?: string
  status?: string[]
  role?: string[]
  email?: string
}

export interface GetUsersResponse {
  data: User[]
  total: number
  page: number
  pageSize: number
  pageCount: number
}

export type CreateUserRequest = Omit<User, 'id' | 'createdAt' | 'updatedAt'> & {
  password: string
}

export type UpdateUserRequest = Partial<CreateUserRequest>

// ── API functions ────────────────────────────────────────────────────────────

export async function getUsers(params: GetUsersParams = {}): Promise<GetUsersResponse> {
  const res = await apiClient.get<GetUsersResponse>('/users', { params })
  return res.data
}

export async function getUserById(id: string): Promise<User> {
  const res = await apiClient.get<User>(`/users/${id}`)
  return res.data
}

export async function createUser(data: CreateUserRequest): Promise<User> {
  const res = await apiClient.post<User>('/users', data)
  return res.data
}

export async function updateUser(id: string, data: UpdateUserRequest): Promise<User> {
  const res = await apiClient.put<User>(`/users/${id}`, data)
  return res.data
}

export async function deleteUser(id: string): Promise<void> {
  await apiClient.delete(`/users/${id}`)
}

export async function deleteUsers(ids: string[]): Promise<void> {
  await apiClient.delete('/users/bulk', { data: { ids } })
}

export async function inviteUser(email: string, role: string): Promise<void> {
  await apiClient.post('/users/invite', { email, role })
}
