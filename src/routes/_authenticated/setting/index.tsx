import { createFileRoute } from '@tanstack/react-router'
import { Setting } from '@/features/setting'

export const Route = createFileRoute('/_authenticated/setting/')({
  component: Setting,
})
