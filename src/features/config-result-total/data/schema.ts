import { z } from 'zod'

export const settingConfigSchema = z.object({
  id: z.union([z.string(), z.number()]),
  rowIndex: z.string().optional(),
  clickValue: z.string().optional(),
  pricePerClick: z.string().optional(),
})

export type SettingConfig = z.infer<typeof settingConfigSchema>
