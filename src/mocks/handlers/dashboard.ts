import { http, HttpResponse, delay } from 'msw'
import { dashboardDb } from '../data/dashboard'

export const dashboardHandlers = [
  http.get('/api/dashboard/stats', async () => {
    await delay(500)
    return HttpResponse.json(dashboardDb.stats)
  }),

  http.get('/api/dashboard/recent-sales', async () => {
    await delay(500)
    return HttpResponse.json(dashboardDb.recentSales)
  }),

  http.get('/api/dashboard/overview', async () => {
    await delay(500)
    return HttpResponse.json(dashboardDb.overviewData)
  }),

  http.get('/api/dashboard/overview-full', async () => {
    await delay(600)
    return HttpResponse.json(dashboardDb)
  }),
]
