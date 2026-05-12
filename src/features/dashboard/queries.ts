import { queryOptions, useQuery } from '@tanstack/react-query'
import {
  getDashboardStats,
  getRecentSales,
  getOverviewData,
  getDashboardOverview,
} from '@/api/dashboard'

export const dashboardQueryKeys = {
  all: ['dashboard'] as const,
  stats: () => [...dashboardQueryKeys.all, 'stats'] as const,
  recentSales: () => [...dashboardQueryKeys.all, 'recentSales'] as const,
  overviewData: () => [...dashboardQueryKeys.all, 'overviewData'] as const,
  full: () => [...dashboardQueryKeys.all, 'full'] as const,
}

export const dashboardOverviewQueryOptions = queryOptions({
  queryKey: dashboardQueryKeys.full(),
  queryFn: () => getDashboardOverview(),
})

export const dashboardStatsQueryOptions = queryOptions({
  queryKey: dashboardQueryKeys.stats(),
  queryFn: () => getDashboardStats(),
})

export const recentSalesQueryOptions = queryOptions({
  queryKey: dashboardQueryKeys.recentSales(),
  queryFn: () => getRecentSales(),
})

export const overviewDataQueryOptions = queryOptions({
  queryKey: dashboardQueryKeys.overviewData(),
  queryFn: () => getOverviewData(),
})

export function useDashboardOverview() {
  return useQuery(dashboardOverviewQueryOptions)
}

export function useDashboardStats() {
  return useQuery(dashboardStatsQueryOptions)
}

export function useRecentSales() {
  return useQuery(recentSalesQueryOptions)
}

export function useOverviewData() {
  return useQuery(overviewDataQueryOptions)
}
