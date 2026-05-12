import { type RfidCard } from './schema'

export const rfidCards: RfidCard[] = [
  {
    id: '1',
    cardCode: 'CARD-2023-001',
    cardType: 'RFID',
    createdAt: '31/12/2024 08:30',
    status: 'active',
    usageType: 'monthly',
    usageInfo: 'Chủ xe: Nguyễn Thị Thu Huyền\nBiển số: 51F - 123.45\nHiệu lực đến: 31/05/2025',
  },
  {
    id: '2',
    cardCode: 'CARD-2023-002',
    cardType: 'RFID',
    createdAt: '31/12/2024 08:30',
    status: 'active',
    usageType: 'single',
    usageInfo: 'Biển số: 51F - 123.45\nThời gian vào: 31/05/2026 08:30\nLàn vào 02',
  },
  {
    id: '3',
    cardCode: 'CARD-2023-003',
    cardType: 'RFID',
    createdAt: '31/12/2024 08:30',
    status: 'active',
    usageType: 'none',
    usageInfo: '_',
  },
  {
    id: '4',
    cardCode: 'CARD-2023-004',
    cardType: 'RFID',
    createdAt: '31/12/2024 08:30',
    status: 'locked',
    usageType: 'monthly',
    usageInfo: 'Lý do: Hết hạn\nNgày khóa: 05/05/2026 08:40',
  },
  {
    id: '5',
    cardCode: 'CARD-2023-005',
    cardType: 'RFID',
    createdAt: '31/12/2024 08:30',
    status: 'locked',
    usageType: 'none',
    usageInfo: 'Lý do: Hỏng chip\nNgày khóa: 05/05/2026 08:45',
  },
  {
    id: '6',
    cardCode: 'CARD-2023-006',
    cardType: 'RFID',
    createdAt: '31/12/2024 08:30',
    status: 'locked',
    usageType: 'none',
    usageInfo: 'Lý do: Hỏng chip\nNgày khóa: 05/05/2026 08:45',
  },
]

export const statusMap: Record<RfidCard['status'], { label: string; className: string }> = {
  active: {
    label: 'Đang hoạt động',
    className: 'bg-green-100 text-green-700 dark:bg-green-900/30 dark:text-green-400',
  },
  locked: {
    label: 'Bị khóa',
    className: 'bg-red-100 text-red-700 dark:bg-red-900/30 dark:text-red-400',
  },
  unused: {
    label: 'Chưa sử dụng',
    className: 'bg-gray-100 text-gray-600 dark:bg-gray-800 dark:text-gray-400',
  },
}

export const usageTypeMap: Record<RfidCard['usageType'], { label: string; className: string }> = {
  monthly: {
    label: 'Gán vé tháng',
    className: 'bg-purple-100 text-purple-700 dark:bg-purple-900/30 dark:text-purple-400',
  },
  single: {
    label: 'Gán vé lượt',
    className: 'bg-blue-100 text-blue-700 dark:bg-blue-900/30 dark:text-blue-400',
  },
  none: {
    label: 'Chưa sử dụng',
    className: 'bg-gray-100 text-gray-600 dark:bg-gray-800 dark:text-gray-400',
  },
}
