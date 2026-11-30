// import { apiClient } from '@/lib/api-client'

export interface SettingResponse {
  statusCode: string
  message: string
  data: {
    rows: datatable
  }
}

export interface datatable {
  id: number
  clickValue?: string | null
  rowIndex?: string | null
  pricePerClick?: string | null
}

export interface RefreshTokenResponse {
  accessToken: string
}

// export async function getList(): Promise<SettingResponse['data']> {
//   const res = await apiClient.get<SettingResponse>('/fb-override-config')
//   return res.data.data
// }

