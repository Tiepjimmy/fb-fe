import { http, HttpResponse, delay } from 'msw'
import { taskDb } from '../data/tasks'
import { type GetTasksResponse } from '@/api/tasks'

export const taskHandlers = [
  http.get('/api/tasks', async ({ request }) => {
    await delay(500)
    const url = new URL(request.url)
    const page = parseInt(url.searchParams.get('page') || '1', 10)
    const pageSize = parseInt(url.searchParams.get('pageSize') || '10', 10)
    
    const allTasks = taskDb.getAll()
    const offset = (page - 1) * pageSize
    const paginated = allTasks.slice(offset, offset + pageSize)

    const response: GetTasksResponse = {
      data: paginated,
      total: allTasks.length,
      page,
      pageSize,
      pageCount: Math.ceil(allTasks.length / pageSize),
    }

    return HttpResponse.json(response)
  }),

  http.get('/api/tasks/:id', async ({ params }) => {
    await delay(500)
    const task = taskDb.getById(params.id as string)
    if (!task) return new HttpResponse('Not found', { status: 404 })
    return HttpResponse.json(task)
  }),

  http.post('/api/tasks', async ({ request }) => {
    await delay(800)
    const data = await request.json() as any
    const created = taskDb.create(data)
    return HttpResponse.json(created, { status: 201 })
  }),

  http.put('/api/tasks/:id', async ({ request, params }) => {
    await delay(800)
    const data = await request.json() as any
    const updated = taskDb.update(params.id as string, data)
    if (!updated) return new HttpResponse('Not found', { status: 404 })
    return HttpResponse.json(updated)
  }),

  http.delete('/api/tasks/bulk', async ({ request }) => {
    await delay(1000)
    const data = await request.json() as { ids: string[] }
    taskDb.deleteMany(data.ids)
    return new HttpResponse('OK', { status: 200 })
  }),

  http.delete('/api/tasks/:id', async ({ params }) => {
    await delay(800)
    taskDb.delete(params.id as string)
    return new HttpResponse('OK', { status: 200 })
  }),
]
