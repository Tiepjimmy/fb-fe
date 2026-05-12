import { http, HttpResponse, delay } from 'msw'

export const authHandlers = [
  http.post('/api/auth/login', async () => {
    await delay(500)
    // return HttpResponse.json({
    //   statusCode: '200',
    //   message: 'OK',
    //   data: {
    //     status: 'success',
    //     accessToken: 'mock-access-token',
    //     user: {
    //       id: 1,
    //       username: 'admin',
    //       fullname: 'Admin User',
    //       role: 'ADMIN',
    //       status: 'ACTIVE',
    //     },
    //   },
    // })
    return new HttpResponse(null, { status: 200 })
  }),

  http.post('/api/auth/logout', async () => {
    await delay(500)
    return new HttpResponse(null, { status: 200 })
  }),

  http.post('/api/auth/refresh-token', async () => {
    await delay(500)
    return HttpResponse.json({ accessToken: 'mock-new-access-token' })
  }),

  http.get('/api/auth/me', async () => {
    await delay(500)
    return HttpResponse.json({
      id: 1,
      username: 'admin',
      fullname: 'Admin User',
      role: 'ADMIN',
      status: 'ACTIVE',
    })
  }),
]
