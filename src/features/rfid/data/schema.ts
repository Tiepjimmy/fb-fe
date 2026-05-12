import { z } from 'zod'

export const CardInventoryStatus = {
  IN_STOCK: 'IN_STOCK',
  ISSUED: 'ISSUED',
} as const


export const CardStatus = {
  ACTIVE: 'ACTIVE',
  INACTIVE: 'INACTIVE',
  BLOCKED: 'BLOCKED',
  LOST: 'LOST',
} as const


export const CardUsageType = {
  UNASSIGNED: 'UNASSIGNED',
  WALK_IN: 'WALK_IN',
  SUBSCRIPTION: 'SUBSCRIPTION',
} as const


export const CardType = {
  NORMAL: 'NORMAL',
  SUBSCRIPTION: 'SUBSCRIPTION',
} as const


export const rfidCardSchema = z.object({
  id: z.union([z.string(), z.number()]),
  uid: z.string().optional(),
  type: z.string().optional(),
  inventoryStatus: z.string().optional(),
  status: z.string(),
  usageType: z.string(),
  createdDate: z.string().optional(),
  createdAtDisplay: z.string().optional(),
  cardStatusLabel: z.string().optional(),
  usageTypeLabel: z.string().optional(),
  locationLabel: z.string().optional(),
  usageInfoLines: z.array(z.string()).optional(),
  cardCode: z.string().optional(),
  cardType: z.string().optional(),
  createdAt: z.string().optional(),
  usageInfo: z.string().optional(),
})

export type RfidCard = z.infer<typeof rfidCardSchema>
