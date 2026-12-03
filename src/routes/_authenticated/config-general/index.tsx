import { createFileRoute } from '@tanstack/react-router'
import { ConfigGeneral } from '@/features/config-general'

export const Route = createFileRoute('/_authenticated/config-general/')({
  component: ConfigGeneral,
})
