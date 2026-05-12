import axios, { type AxiosError, type AxiosInstance } from 'axios'
import { toast } from 'sonner'
import { getCookie } from '@/lib/cookies';

const BASE_URL = import.meta.env.VITE_API_BASE_URL ?? '/api'

export const apiClient: AxiosInstance = axios.create({
  baseURL: BASE_URL,
  timeout: 30_000,
  headers: {
    'Content-Type': 'application/json',
    Accept: 'application/json',
  },
  withCredentials: true,
})

apiClient.interceptors.response.use(
    (response) => {
        // Nếu response thành công (2xx), trả về data luôn
        if (response.data.statusCode === '401') {
            toast.error(`Phiên đăng nhập đã hết hạn!`)
            window.location.href = 'sign-in';
        }
        return response;
    },
    (error) => {
        // Khi server trả về lỗi (401, 400, 500...), nó sẽ rơi vào đây
        if (error.response) {
            console.log(error,'44')
            // Đây chính là cái object bạn thấy trong Postman
            const serverError = error.response.data;

            const statusCode = serverError.statusCode; // "401"
            if (statusCode === '401') {
                // Ví dụ: Xử lý logout hoặc xóa cookie khi token hết hạn
                console.error('Token không hợp lệ hoặc hết hạn');
            }

            // Bạn có thể trả về message lỗi để phía UI hiển thị (Toast/Notification)
            return Promise.reject(serverError);
        }

        return Promise.reject(error);
    }
);

// ── Request interceptor ──────────────────────────────────────────────────────
apiClient.interceptors.request.use(
  (config) => {
    const raw = getCookie('auth_access_token')
    const token: string = raw ? (JSON.parse(raw) as string) : ''
    if (token) {
      config.headers.Authorization = `Bearer ${token}`
    }

    return config
  },
  (error) => Promise.reject(error)
)

// ── Refresh token state (tránh nhiều request cùng refresh song song) ─────────
let isRefreshing = false
let refreshQueue: Array<(token: string) => void> = []

function processQueue(newToken: string) {
  refreshQueue.forEach((resolve) => resolve(newToken))
  refreshQueue = []
}

// ── Response interceptor ─────────────────────────────────────────────────────
apiClient.interceptors.response.use(
  (response) => response,
  async (error: AxiosError) => {
    const status = error.response?.status
    const originalRequest = error.config as typeof error.config & { _retry?: boolean }
    // 401 → thử refresh token trước khi redirect
    if (status === 401 && !originalRequest?._retry && !originalRequest.url?.includes('/auth/refresh-token')) {
      const { useAuthStore } = await import('@/stores/auth-store')
      const { setAccessToken, reset } = useAuthStore.getState().auth

      // Đang refresh → xếp request vào queue chờ
      if (isRefreshing) {
        return new Promise((resolve) => {
          refreshQueue.push((token) => {
            if (originalRequest) {
              originalRequest.headers = originalRequest.headers ?? {}
              originalRequest.headers.Authorization = `Bearer ${token}`
              resolve(apiClient(originalRequest))
            }
          })
        })
      }

      originalRequest._retry = true
      isRefreshing = true

      try {
        const { refreshToken } = await import('@/api/auth')
        const { accessToken: newToken } = await refreshToken()

        setAccessToken(newToken)
        processQueue(newToken)

        if (originalRequest) {
          originalRequest.headers = originalRequest.headers ?? {}
          originalRequest.headers.Authorization = `Bearer ${newToken}`
          return apiClient(originalRequest)
        }
      } catch {
        refreshQueue = []
        reset()
        const redirect = encodeURIComponent(window.location.pathname + window.location.search)
        window.location.href = `/sign-in?redirect=${redirect}`
        return Promise.reject(error)
      } finally {
        isRefreshing = false
      }
    }

    if (status === 403) {
      toast.error('You do not have permission to perform this action.')
    }

    if (status === 500) {
      toast.error('Internal server error. Please try again later.')
      if (import.meta.env.PROD) {
        window.location.href = '/500'
      }
    }

    if (!error.response && error.code !== 'ERR_CANCELED') {
      if (error.code === 'ECONNABORTED') {
        toast.error('Request timed out. Please try again.')
      } else {
        toast.error('Network error. Please check your connection.')
      }
    }

    return Promise.reject(error)
  }
)
