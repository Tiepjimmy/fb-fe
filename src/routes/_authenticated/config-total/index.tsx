import { createFileRoute } from '@tanstack/react-router'
import { ConfigTotal } from "@/features/config-result-total";

export const Route = createFileRoute('/_authenticated/config-total/')({
  component: ConfigTotal,
})
