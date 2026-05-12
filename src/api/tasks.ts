import { apiClient } from '@/lib/api-client'
import { type Task } from '@/features/tasks/data/schema'

// ── Request / Response types ─────────────────────────────────────────────────

export interface GetTasksParams {
  page?: number
  pageSize?: number
  filter?: string
  status?: string[]
  label?: string[]
  priority?: string[]
}

export interface GetTasksResponse {
  data: Task[]
  total: number
  page: number
  pageSize: number
  pageCount: number
}

export type CreateTaskRequest = Omit<Task, 'id'>

export type UpdateTaskRequest = Partial<CreateTaskRequest>

// ── API functions ────────────────────────────────────────────────────────────

export async function getTasks(params: GetTasksParams = {}): Promise<GetTasksResponse> {
  const res = await apiClient.get<GetTasksResponse>('/tasks', { params })
  return res.data
}

export async function getTaskById(id: string): Promise<Task> {
  const res = await apiClient.get<Task>(`/tasks/${id}`)
  return res.data
}

export async function createTask(data: CreateTaskRequest): Promise<Task> {
  const res = await apiClient.post<Task>('/tasks', data)
  return res.data
}

export async function updateTask(id: string, data: UpdateTaskRequest): Promise<Task> {
  const res = await apiClient.put<Task>(`/tasks/${id}`, data)
  return res.data
}

export async function deleteTask(id: string): Promise<void> {
  await apiClient.delete(`/tasks/${id}`)
}

export async function deleteTasks(ids: string[]): Promise<void> {
  await apiClient.delete('/tasks/bulk', { data: { ids } })
}
