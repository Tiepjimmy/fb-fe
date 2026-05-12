import { useEffect, useRef } from 'react'
import { io } from 'socket.io-client'
import { env } from '@/env'

function getSocketBaseUrl(): string {
  const apiBase = env.VITE_API_BASE_URL ?? ''
  if (apiBase.startsWith('/') || !apiBase) return window.location.origin
  try {
    return new URL(apiBase).origin
  } catch {
    return window.location.origin
  }
}

export function useRealmSocket({
  onLaneUpdated,
}: {
  onLaneUpdated: (payload: any) => void
}) {
  const onLaneUpdatedRef = useRef(onLaneUpdated)
  useEffect(() => {
    onLaneUpdatedRef.current = onLaneUpdated
  })

  useEffect(() => {
    const socket = io(`${getSocketBaseUrl()}/ws/realm`, {
      transports: ['websocket'],
    })

    socket.on('connect', () =>
      console.log('[RealmSocket] Connected to /ws/realm', socket.id),
    )

    socket.on('LANE_UPDATED', (payload) => {
      console.log('[RealmSocket] LANE_UPDATED received', payload)
      onLaneUpdatedRef.current(payload)
    })

    socket.on('disconnect', () => console.log('[RealmSocket] Disconnected'))

    return () => {
      socket.disconnect()
    }
  }, [])
}
