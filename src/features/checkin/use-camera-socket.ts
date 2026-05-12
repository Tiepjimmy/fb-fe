import { useEffect, useRef } from 'react'
import { io, Socket } from 'socket.io-client'
import { env } from '@/env'

export interface CameraLog {
  id: number
  realmId: number | null
  ticketId: number | null
  imageUrl: string | null
  plateNumber?: string | null
  type: string
  capturedAt: string | null
  createdBy: string | null
  isDeleted: boolean
  createdDate: string
  updatedDate: string | null
}

export interface CameraEventPayload {
  type: 'camera:created' | 'camera:event'
  timestamp?: string
  data: CameraLog
}

function getSocketBaseUrl(): string {
  const apiBase = env.VITE_API_BASE_URL ?? ''
  if (apiBase.startsWith('/') || !apiBase) return window.location.origin
  try {
    return new URL(apiBase).origin
  } catch {
    return window.location.origin
  }
}

export function useCameraSocket({
  ticketId,
  onCameraEvent,
  onConnect,
  onDisconnect,
}: {
  ticketId: number | null | undefined
  onCameraEvent?: (payload: CameraEventPayload) => void
  onConnect?: () => void
  onDisconnect?: () => void
}) {
  const socketRef = useRef<Socket | null>(null)

  // Gộp tất cả callbacks vào 1 ref duy nhất để đồng bộ sau mỗi render
  const callbacksRef = useRef({ onCameraEvent, onConnect, onDisconnect })
  useEffect(() => {
    callbacksRef.current = { onCameraEvent, onConnect, onDisconnect }
  })

  useEffect(() => {
    if (!ticketId) return

    const socket = io(`${getSocketBaseUrl()}/camera-ws`, {
      transports: ['websocket'],
    })
    socketRef.current = socket

    socket.on('connect', () => {
      callbacksRef.current.onConnect?.()
      socket.emit(
        'camera:join-ticket',
        { ticketId },
        (ack: { ok: boolean; room?: string; message?: string }) => {
          if (!ack?.ok) {
            console.warn('[CameraSocket] join-ticket failed:', ack?.message)
          }
        },
      )
    })

    socket.on('camera:event', (payload: CameraEventPayload) => {
      callbacksRef.current.onCameraEvent?.(payload)
    })

    socket.on('disconnect', () => callbacksRef.current.onDisconnect?.())

    socket.on('connect_error', (err) =>
      console.error('[CameraSocket] connect_error:', err.message),
    )

    return () => {
      socket.disconnect()
      socketRef.current = null
    }
  }, [ticketId]) // reconnect khi đổi ticket, không reconnect khi callback thay đổi

  return { socket: socketRef }
}
