import { queryOptions, useMutation, useQuery, useQueryClient } from '@tanstack/react-query'
import {
  getTasks,
  getTaskById,
  createTask,
  updateTask,
  deleteTask,
  deleteTasks,
  type GetTasksParams,
  type CreateTaskRequest,
  type UpdateTaskRequest,
} from '@/api/tasks'
import { toast } from 'sonner'
import { type Task } from './data/schema'

export const tasksQueryKeys = {
  all: ['tasks'] as const,
  lists: () => [...tasksQueryKeys.all, 'list'] as const,
  list: (params: GetTasksParams) => [...tasksQueryKeys.lists(), params] as const,
  details: () => [...tasksQueryKeys.all, 'detail'] as const,
  detail: (id: string) => [...tasksQueryKeys.details(), id] as const,
}

export const tasksQueryOptions = (params: GetTasksParams) =>
  queryOptions({
    queryKey: tasksQueryKeys.list(params),
    queryFn: () => getTasks(params),
  })

export const taskQueryOptions = (id: string) =>
  queryOptions({
    queryKey: tasksQueryKeys.detail(id),
    queryFn: () => getTaskById(id),
  })

export function useGetTasks(params: GetTasksParams = {}) {
  return useQuery(tasksQueryOptions(params))
}

export function useCreateTask() {
  const queryClient = useQueryClient()
  return useMutation({
    mutationFn: (data: CreateTaskRequest) => createTask(data),
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: tasksQueryKeys.lists() })
      toast.success('Task created successfully.')
    },
  })
}

export function useUpdateTask() {
  const queryClient = useQueryClient()
  return useMutation({
    mutationFn: ({ id, data }: { id: string; data: UpdateTaskRequest }) => updateTask(id, data),
    onMutate: async ({ id }) => {
      await queryClient.cancelQueries({ queryKey: tasksQueryKeys.all })
      const previousTask = queryClient.getQueryData<Task>(tasksQueryKeys.detail(id))
      return { previousTask }
    },
    onError: (_, { id }, context) => {
      if (context?.previousTask) {
        queryClient.setQueryData(tasksQueryKeys.detail(id), context.previousTask)
      }
    },
    onSettled: () => {
      queryClient.invalidateQueries({ queryKey: tasksQueryKeys.all })
    },
  })
}

export function useDeleteTask() {
  const queryClient = useQueryClient()
  return useMutation({
    mutationFn: (id: string) => deleteTask(id),
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: tasksQueryKeys.lists() })
      toast.success('Task deleted successfully.')
    },
  })
}

export function useDeleteTasks() {
  const queryClient = useQueryClient()
  return useMutation({
    mutationFn: (ids: string[]) => deleteTasks(ids),
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: tasksQueryKeys.lists() })
      toast.success('Tasks deleted successfully.')
    },
  })
}
