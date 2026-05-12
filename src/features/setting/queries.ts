import {
  queryOptions,
  useMutation,
  useQuery,
  useQueryClient
} from '@tanstack/react-query'

import { toast } from 'sonner'
import { apiClient } from '@/lib/api-client'

/* =========================
   TYPES
========================= */

export type FbOverrideConfig = {
  id: string
  rowIndex: number
  click: number
  pricePerClick: number
  isActive: boolean
}

type ApiResponse<T> = {
  statusCode: string
  message: string
  data: T
}

export type GetSettingsResponse = {
  active: boolean
  role: string
  rows: FbOverrideConfig[]
}

export type CreateSettingRequest = {
  rowIndex: number
  clickValue: number
  pricePerClick: number
}

export type UpdateSettingRequest = {
  rowIndex: number
  clickValue: number
  pricePerClick: number
}

/* =========================
   QUERY KEYS
========================= */

const settingsQueryKeys = {
  all: ['fb-override-config'] as const,
  lists: () => [...settingsQueryKeys.all, 'list'] as const
}

/* =========================
   GET SETTINGS
========================= */

async function getSettings(): Promise<GetSettingsResponse> {

  const res =
      await apiClient.get<ApiResponse<GetSettingsResponse>>(
          '/fb-override-config'
      )

  return res.data.data
}

/* =========================
   QUERY OPTIONS
========================= */

const settingsQueryOptions = () =>
    queryOptions({
      queryKey: settingsQueryKeys.lists(),
      queryFn: getSettings
    })

/* =========================
   HOOK: GET
========================= */

export function useGetSettings() {

  return useQuery(settingsQueryOptions())

}

/* =========================
   CREATE
========================= */

async function createSetting(data: CreateSettingRequest) {

  const res =
      await apiClient.post<ApiResponse<any>>(
          '/fb-override-config',
          data
      )

  return res.data.data
}

export function useCreateSetting() {

  const queryClient = useQueryClient()

  return useMutation({
    mutationFn: createSetting,

    onSuccess: (data) => {

      queryClient.invalidateQueries({
        queryKey: settingsQueryKeys.lists()
      })
    }
  })
}

/* =========================
   UPDATE
========================= */

async function updateSetting(id: string | number, data: UpdateSettingRequest) {
  console.log(data,4444)
  const res =
      await apiClient.patch(
          `/fb-override-config/${id}`,
          data
      )

  return res.data.data
}

export function useUpdateSetting() {

  const queryClient = useQueryClient()

  return useMutation({
    mutationFn: ({ id, data }: any) =>
        updateSetting(id, data),
    onSuccess: () => {
      queryClient.invalidateQueries({
        queryKey: settingsQueryKeys.lists()
      })

    }
  })
}

/* =========================
   DELETE
========================= */

async function deleteSetting(id: string | number) {

  await apiClient.delete(
      `/fb-override-config/${id}`
  )

}

export function useDeleteSetting() {

  const queryClient = useQueryClient()

  return useMutation({
    mutationFn: deleteSetting,

    onSuccess: () => {

      queryClient.invalidateQueries({
        queryKey: settingsQueryKeys.lists()
      })

      toast.success('Xóa bản ghi thành công')
    }
  })
}
