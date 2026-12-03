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

export type CurrencyCode = 'VND' | 'USD'

export const DEFAULT_CURRENCY: CurrencyCode = 'VND'

// Dùng chung cho Segmented chọn đơn vị tiền tệ
export const CURRENCY_OPTIONS: { label: string; value: CurrencyCode }[] = [
  { label: 'đ (VND)', value: 'VND' },
  { label: '$ (USD)', value: 'USD' },
]

export function formatMoney(value: number, currency: CurrencyCode = DEFAULT_CURRENCY) {
  const amount = Number(value) || 0

  return currency === 'USD'
      ? `$${new Intl.NumberFormat('en-US').format(amount)}`
      : `${new Intl.NumberFormat('vi-VN').format(amount)} đ`
}

export type configTotal = {
  id: string
  result: number
  total: number
  currency: CurrencyCode
}

type ApiResponse<T> = {
  statusCode: string
  message: string
  data: T
}
//
// export type GetConfigTotalsResponse = {
//   active: boolean
//   role: string
//   rows: FbOverrideConfig[]
// }

export type CreateconfigTotalRequest = {
  result: number
  total: number
  currency?: CurrencyCode
}

// Backend bỏ qua field không gửi => có thể chỉ gửi { currency } để đổi đơn vị
export type UpdateconfigTotalRequest = {
  result?: number
  total?: number
  currency?: CurrencyCode
}

/* =========================
   QUERY KEYS
========================= */

const settingsQueryKeys = {
  all: ['config-total'] as const,
  lists: () => [...settingsQueryKeys.all, 'list'] as const
}

/* =========================
   GET SETTINGS
========================= */

async function getConfigTotals(): Promise<configTotal[]> {

  const res =
      await apiClient.get<ApiResponse<configTotal[]>>(
          '/config-total'
      )

  return res.data.data
}

/* =========================
   QUERY OPTIONS
========================= */

const settingsQueryOptions = () =>
    queryOptions({
      queryKey: settingsQueryKeys.lists(),
      queryFn: getConfigTotals
    })

/* =========================
   HOOK: GET
========================= */

export function useGetConfigTotals() {

  return useQuery(settingsQueryOptions())

}

/* =========================
   CREATE
========================= */

async function createConfigTotal(data: CreateconfigTotalRequest) {

  const res =
      await apiClient.post<ApiResponse<any>>(
          '/config-total',
          data
      )

  return res.data.data
}

export function useCreateConfigTotal() {

  const queryClient = useQueryClient()

  return useMutation({
    mutationFn: createConfigTotal,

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

async function updateConfigTotal(id: string | number, data: UpdateconfigTotalRequest) {
  const res =
      await apiClient.patch(
          `/config-total/${id}`,
          data
      )

  return res.data.data
}

export function useUpdateConfigTotal() {

  const queryClient = useQueryClient()

  return useMutation({
    mutationFn: ({ id, data }: any) =>
        updateConfigTotal(id, data),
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

async function deleteConfigTotal(id: string | number) {

  await apiClient.delete(
      `/config-total/${id}`
  )

}

export function useDeleteConfigTotal() {

  const queryClient = useQueryClient()

  return useMutation({
    mutationFn: deleteConfigTotal,

    onSuccess: () => {

      queryClient.invalidateQueries({
        queryKey: settingsQueryKeys.lists()
      })

      toast.success('Xóa bản ghi thành công')
    }
  })
}
