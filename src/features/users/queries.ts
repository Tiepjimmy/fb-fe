import { queryOptions, useMutation, useQuery, useQueryClient } from '@tanstack/react-query'
import {
  getUsers,
  getUserById,
  createUser,
  updateUser,
  deleteUser,
  deleteUsers,
  inviteUser,
  type GetUsersParams,
  type CreateUserRequest,
  type UpdateUserRequest,
} from '@/api/users'
import { type User } from './data/schema'
import { toast } from 'sonner'

export const usersQueryKeys = {
  all: ['users'] as const,
  lists: () => [...usersQueryKeys.all, 'list'] as const,
  list: (params: GetUsersParams) => [...usersQueryKeys.lists(), params] as const,
  details: () => [...usersQueryKeys.all, 'detail'] as const,
  detail: (id: string) => [...usersQueryKeys.details(), id] as const,
}

export const usersQueryOptions = (params: GetUsersParams) =>
  queryOptions({
    queryKey: usersQueryKeys.list(params),
    queryFn: () => getUsers(params),
  })

export const userQueryOptions = (id: string) =>
  queryOptions({
    queryKey: usersQueryKeys.detail(id),
    queryFn: () => getUserById(id),
  })

export function useGetUsers(params: GetUsersParams = {}) {
  return useQuery(usersQueryOptions(params))
}

export function useGetUser(id: string) {
  return useQuery(userQueryOptions(id))
}

export function useCreateUser() {
  const queryClient = useQueryClient()
  return useMutation({
    mutationFn: (data: CreateUserRequest) => createUser(data),
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: usersQueryKeys.lists() })
      toast.success('User created successfully.')
    },
  })
}

export function useUpdateUser() {
  const queryClient = useQueryClient()
  return useMutation({
    mutationFn: ({ id, data }: { id: string; data: UpdateUserRequest }) => updateUser(id, data),
    // Optimistic update
    onMutate: async ({ id, data }) => {
      await queryClient.cancelQueries({ queryKey: usersQueryKeys.all })

      const previousUser = queryClient.getQueryData<User>(usersQueryKeys.detail(id))
      const previousLists = queryClient.getQueriesData<import('@/api/users').GetUsersResponse>({
        queryKey: usersQueryKeys.lists()
      })

      if (previousUser) {
        queryClient.setQueryData<User>(usersQueryKeys.detail(id), {
          ...previousUser,
          ...data,
          updatedAt: new Date(),
        })
      }

      // Optimistically update lists
      queryClient.setQueriesData<import('@/api/users').GetUsersResponse>(
        { queryKey: usersQueryKeys.lists() },
        (oldData) => {
          if (!oldData) return oldData
          return {
            ...oldData,
            data: oldData.data.map((user) => 
              user.id === id ? { ...user, ...data } : user
            ),
          }
        }
      )

      return { previousUser, previousLists }
    },
    onError: (_, { id }, context) => {
      if (context?.previousUser) {
        queryClient.setQueryData(usersQueryKeys.detail(id), context.previousUser)
      }
      if (context?.previousLists) {
        context.previousLists.forEach(([key, value]) => {
          queryClient.setQueryData(key, value)
        })
      }
      toast.error('Failed to update user.')
    },
    onSettled: () => {
      queryClient.invalidateQueries({ queryKey: usersQueryKeys.all })
    },
  })
}

export function useDeleteUser() {
  const queryClient = useQueryClient()
  return useMutation({
    mutationFn: (id: string) => deleteUser(id),
    onMutate: async (id) => {
      await queryClient.cancelQueries({ queryKey: usersQueryKeys.lists() })
      const previousLists = queryClient.getQueriesData<import('@/api/users').GetUsersResponse>({
        queryKey: usersQueryKeys.lists()
      })

      queryClient.setQueriesData<import('@/api/users').GetUsersResponse>(
        { queryKey: usersQueryKeys.lists() },
        (oldData) => {
          if (!oldData) return oldData
          return {
            ...oldData,
            data: oldData.data.filter((u) => u.id !== id),
            total: oldData.total - 1,
          }
        }
      )
      return { previousLists }
    },
    onError: (_, __, context) => {
      if (context?.previousLists) {
        context.previousLists.forEach(([key, value]) => {
          queryClient.setQueryData(key, value)
        })
      }
      toast.error('Failed to delete user.')
    },
    onSuccess: () => {
      toast.success('User deleted successfully.')
    },
    onSettled: () => {
      queryClient.invalidateQueries({ queryKey: usersQueryKeys.lists() })
    },
  })
}

export function useDeleteUsers() {
  const queryClient = useQueryClient()
  return useMutation({
    mutationFn: (ids: string[]) => deleteUsers(ids),
    onMutate: async (ids) => {
      await queryClient.cancelQueries({ queryKey: usersQueryKeys.lists() })
      const previousLists = queryClient.getQueriesData<import('@/api/users').GetUsersResponse>({
        queryKey: usersQueryKeys.lists()
      })

      queryClient.setQueriesData<import('@/api/users').GetUsersResponse>(
        { queryKey: usersQueryKeys.lists() },
        (oldData) => {
          if (!oldData) return oldData
          return {
            ...oldData,
            data: oldData.data.filter((u) => !ids.includes(u.id)),
            total: oldData.total - ids.length,
          }
        }
      )
      return { previousLists }
    },
    onError: (_, __, context) => {
      if (context?.previousLists) {
        context.previousLists.forEach(([key, value]) => {
          queryClient.setQueryData(key, value)
        })
      }
      toast.error('Failed to delete users.')
    },
    onSuccess: () => {
      toast.success('Users deleted successfully.')
    },
    onSettled: () => {
      queryClient.invalidateQueries({ queryKey: usersQueryKeys.lists() })
    },
  })
}

export function useInviteUser() {
  return useMutation({
    mutationFn: ({ email, role }: { email: string; role: string }) => inviteUser(email, role),
    onSuccess: () => {
      toast.success('User invited successfully.')
    },
  })
}
