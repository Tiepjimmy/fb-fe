import { apiClient } from '@/lib/api-client'

// ── Types ────────────────────────────────────────────────────────────────────

export interface DashboardStats {
  totalRevenue: number
  revenueChangePercent: number
  subscriptions: number
  subscriptionsChangePercent: number
  sales: number
  salesChangePercent: number
  activeNow: number
  activeChangeCount: number
}

export interface RecentSale {
  id: string
  name: string
  email: string
  avatarUrl?: string
  amount: number
}

export interface OverviewDataPoint {
  month: string
  total: number
}

export interface DashboardOverview {
  stats: DashboardStats
  recentSales: RecentSale[]
  overviewData: OverviewDataPoint[]
}

type ApiResponse<T> = {
  statusCode: string
  message: string
  data: T
}

const emptyDashboardOverview: DashboardOverview = {
  stats: {
    totalRevenue: 0,
    revenueChangePercent: 0,
    subscriptions: 0,
    subscriptionsChangePercent: 0,
    sales: 0,
    salesChangePercent: 0,
    activeNow: 0,
    activeChangeCount: 0,
  },
  recentSales: [],
  overviewData: [],
}

function unwrapResponse<T>(value: T | ApiResponse<T>): T {
  if (
    value &&
    typeof value === 'object' &&
    'data' in value &&
    'statusCode' in value
  ) {
    return (value as ApiResponse<T>).data
  }

  return value as T
}

// ── API functions ────────────────────────────────────────────────────────────

export async function getDashboardStats(): Promise<DashboardStats> {
  const res = await apiClient.get<DashboardStats | ApiResponse<DashboardStats>>('/dashboard/stats')
  return unwrapResponse(res.data)
}

export async function getRecentSales(): Promise<RecentSale[]> {
  const res = await apiClient.get<RecentSale[] | ApiResponse<RecentSale[]>>('/dashboard/recent-sales')
  return unwrapResponse(res.data)
}

export async function getOverviewData(): Promise<OverviewDataPoint[]> {
  const res = await apiClient.get<OverviewDataPoint[] | ApiResponse<OverviewDataPoint[]>>('/dashboard/overview')
  return unwrapResponse(res.data)
}

export async function getDashboardOverview(): Promise<DashboardOverview> {
  try {
    const res = await apiClient.get<DashboardOverview | ApiResponse<DashboardOverview>>('/dashboard/overview-full')
    return {
      ...emptyDashboardOverview,
      ...unwrapResponse(res.data),
    }
  } catch {
    return emptyDashboardOverview
  }
}
