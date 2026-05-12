import { http, HttpResponse, delay } from 'msw'
import { userDb } from '../data/users'
import { type GetUsersResponse } from '@/api/users'

export const userHandlers = [
  http.get('/api/users', async ({ request }) => {
    await delay(500)
    const url = new URL(request.url)
    const page = parseInt(url.searchParams.get('page') || '1', 10)
    const pageSize = parseInt(url.searchParams.get('pageSize') || '10', 10)
    
    // In a real app we would apply filters here (search, status, role)
    // For MSW mock, we'll just implement simple pagination
    const allUsers = userDb.getAll()
    const offset = (page - 1) * pageSize
    const paginatedUsers = allUsers.slice(offset, offset + pageSize)

    const response: GetUsersResponse = {
      data: paginatedUsers,
      total: allUsers.length,
      page,
      pageSize,
      pageCount: Math.ceil(allUsers.length / pageSize),
    }

    return HttpResponse.json(response)
  }),

  http.get('/api/users/:id', async ({ params }) => {
    await delay(500)
    const user = userDb.getById(params.id as string)
    if (!user) {
      return new HttpResponse('Not found', { status: 404 })
    }
    return HttpResponse.json(user)
  }),

  http.post('/api/users', async ({ request }) => {
    await delay(800)
    const data = await request.json() as any
    const newUser = userDb.create(data)
    return HttpResponse.json(newUser, { status: 201 })
  }),

  http.put('/api/users/:id', async ({ request, params }) => {
    await delay(800)
    const data = await request.json() as any
    const updated = userDb.update(params.id as string, data)
    if (!updated) {
      return new HttpResponse('Not found', { status: 404 })
    }
    return HttpResponse.json(updated)
  }),

  http.delete('/api/users/bulk', async ({ request }) => {
    await delay(1000)
    const data = await request.json() as { ids: string[] }
    userDb.deleteMany(data.ids)
    return new HttpResponse('OK', { status: 200 })
  }),

  http.delete('/api/users/:id', async ({ params }) => {
    await delay(800)
    userDb.delete(params.id as string)
    return new HttpResponse('OK', { status: 200 })
  }),
]
