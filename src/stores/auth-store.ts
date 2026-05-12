import { create } from 'zustand'
import { getCookie, setCookie, removeCookie } from '@/lib/cookies'
import type { AuthUser } from '@/api/auth'

const ACCESS_TOKEN_KEY = 'auth_access_token'
const USER_KEY = 'auth_user'

const ACCESS_TOKEN_MAX_AGE = 60 * 60 * 24      // 1 ngày (khớp access token BE)

interface AuthState {
  auth: {
    user: AuthUser | null
    setUser: (user: AuthUser) => void

    accessToken: string
    setAccessToken: (token: string) => void
    resetAccessToken: () => void

    reset: () => void
  }
}

export const useAuthStore = create<AuthState>()((set) => {
  const cookieAccess = getCookie(ACCESS_TOKEN_KEY)
  const initAccessToken = cookieAccess ? (JSON.parse(cookieAccess) as string) : ''

  const storedUser = localStorage.getItem(USER_KEY)
  const initUser: AuthUser | null = storedUser ? (JSON.parse(storedUser) as AuthUser) : null

  return {
    auth: {
      user: initUser,

      setUser: (user) =>
        set((state) => {
          if (user) localStorage.setItem(USER_KEY, JSON.stringify(user))
          else localStorage.removeItem(USER_KEY)
          return { ...state, auth: { ...state.auth, user } }
        }),

      accessToken: initAccessToken,

      setAccessToken: (token) =>
        set((state) => {
          setCookie(ACCESS_TOKEN_KEY, JSON.stringify(token), ACCESS_TOKEN_MAX_AGE)
          return { ...state, auth: { ...state.auth, accessToken: token } }
        }),

      resetAccessToken: () =>
        set((state) => {
          removeCookie(ACCESS_TOKEN_KEY)
          return { ...state, auth: { ...state.auth, accessToken: '' } }
        }),

      reset: () =>
        set((state) => {
          removeCookie(ACCESS_TOKEN_KEY)
          localStorage.removeItem(USER_KEY)
          return {
            ...state,
            auth: { ...state.auth, user: null, accessToken: '' },
          }
        }),
    },
  }
})
