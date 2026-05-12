import { queryOptions, useMutation, useQuery, useQueryClient } from '@tanstack/react-query'
import { toast } from 'sonner'
import { apiClient } from '@/lib/api-client'
import { type RfidCard } from './data/schema'

type ApiResponse<T> = {
  statusCode: string
  message: string
  data: T
}

export type GetCardsParams = {
  page?: number
  pageSize?: number
  uid?: string
  status?: string
  usageType?: string
}

export type GetCardsResponse = {
  items: RfidCard[]
  total: number
  page: number
  pageSize: number
}

export type CreateCardRequest = {
  uid: string
  type?: string
  status: string
  inventoryStatus?: string
  usageType?: string
}

const cardsQueryKeys = {
  all: ['cards'] as const,
  lists: () => [...cardsQueryKeys.all, 'list'] as const,
  list: (params: GetCardsParams) => [...cardsQueryKeys.lists(), params] as const,
}

async function getCards(params: GetCardsParams): Promise<GetCardsResponse> {
  const res = await apiClient.get<ApiResponse<GetCardsResponse>>('/cards', {
    params: {
      page: params.page,
      page_size: params.pageSize,
      uid: params.uid,
      status: params.status,
      usage_type: params.usageType,
    },
  })

  return res.data.data
}

async function createCard(data: CreateCardRequest): Promise<RfidCard> {
  const res = await apiClient.post<ApiResponse<RfidCard>>('/cards', data)
  return res.data.data
}

async function deleteCard(id: string | number): Promise<void> {
  await apiClient.delete(`/cards/${id}`)
}

const cardsQueryOptions = (params: GetCardsParams) =>
  queryOptions({
    queryKey: cardsQueryKeys.list(params),
    queryFn: () => getCards(params),
  })

export function useGetCards(params: GetCardsParams = {}) {
  return useQuery(cardsQueryOptions(params))
}

export function useCreateCard() {
  const queryClient = useQueryClient()

  return useMutation({
    mutationFn: createCard,
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: cardsQueryKeys.lists() })
      toast.success('Tạo thẻ thành công.')
    },
  })
}

export function useDeleteCard() {
  const queryClient = useQueryClient()

  return useMutation({
    mutationFn: deleteCard,
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: cardsQueryKeys.lists() })
      toast.success('Xóa thẻ thành công.')
    },
  })
}
