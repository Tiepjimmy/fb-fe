import { createFileRoute } from '@tanstack/react-router'
import { Rfid } from '@/features/rfid'

export const Route = createFileRoute('/_authenticated/rfid/')({
  component: Rfid,
})
