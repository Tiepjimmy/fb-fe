import { type ColumnDef } from '@tanstack/react-table'
import { cn } from '@/lib/utils'
import { Checkbox } from '@/components/ui/checkbox'
import { DataTableColumnHeader } from '@/components/data-table'
import { type RfidCard } from '../data/schema'
import { statusMap, usageTypeMap } from '../data/data'

export const rfidColumns: ColumnDef<RfidCard>[] = [
  {
    id: 'select',
    header: ({ table }) => (
      <Checkbox
        checked={
          table.getIsAllPageRowsSelected() ||
          (table.getIsSomePageRowsSelected() && 'indeterminate')
        }
        onCheckedChange={(value) => table.toggleAllPageRowsSelected(!!value)}
        aria-label='Select all'
        className='translate-y-[2px]'
      />
    ),
    cell: ({ row }) => (
      <Checkbox
        checked={row.getIsSelected()}
        onCheckedChange={(value) => row.toggleSelected(!!value)}
        aria-label='Select row'
        className='translate-y-[2px]'
      />
    ),
    enableSorting: false,
    enableHiding: false,
  },
  {
    accessorKey: 'cardCode',
    header: ({ column }) => (
      <DataTableColumnHeader column={column} title='Mã thẻ' />
    ),
    cell: ({ row }) => (
      <span className='font-mono text-sm font-medium text-foreground'>
        {row.getValue('cardCode')}
      </span>
    ),
    enableHiding: false,
  },
  {
    accessorKey: 'cardType',
    header: ({ column }) => (
      <DataTableColumnHeader column={column} title='Loại thẻ' />
    ),
    cell: ({ row }) => (
      <span className='text-sm'>{row.getValue('cardType')}</span>
    ),
  },
  {
    accessorKey: 'createdAt',
    header: ({ column }) => (
      <DataTableColumnHeader column={column} title='Ngày tạo thẻ' />
    ),
    cell: ({ row }) => (
      <span className='text-sm font-semibold whitespace-nowrap'>
        {row.getValue('createdAt')}
      </span>
    ),
  },
  {
    accessorKey: 'status',
    header: ({ column }) => (
      <DataTableColumnHeader column={column} title='Trạng thái' />
    ),
    cell: ({ row }) => {
      const status = row.getValue('status') as RfidCard['status']
      const config = statusMap[status]
      return (
        <span
          className={cn(
            'inline-flex items-center rounded-full px-2.5 py-0.5 text-xs font-bold whitespace-nowrap',
            config.className
          )}
        >
          {config.label}
        </span>
      )
    },
    filterFn: (row, id, value) => value.includes(row.getValue(id)),
    enableSorting: false,
    enableHiding: false,
  },
  {
    accessorKey: 'usageType',
    header: ({ column }) => (
      <DataTableColumnHeader column={column} title='Loại sử dụng' />
    ),
    cell: ({ row }) => {
      const usageType = row.getValue('usageType') as RfidCard['usageType']
      const config = usageTypeMap[usageType]
      return (
        <span
          className={cn(
            'inline-flex items-center rounded-full px-2.5 py-0.5 text-xs font-bold whitespace-nowrap',
            config.className
          )}
        >
          {config.label}
        </span>
      )
    },
    filterFn: (row, id, value) => value.includes(row.getValue(id)),
    enableSorting: false,
  },
  {
    accessorKey: 'usageInfo',
    header: ({ column }) => (
      <DataTableColumnHeader column={column} title='Thông tin sử dụng' />
    ),
    cell: ({ row }) => {
      const info = row.getValue('usageInfo') as string
      if (!info || info === '_') {
        return <span className='text-muted-foreground text-sm'>—</span>
      }
      return (
        <div className='text-xs font-semibold text-foreground whitespace-pre-line leading-5'>
          {info}
        </div>
      )
    },
    enableSorting: false,
  },
  {
    id: 'actions',
    header: () => (
      <span className='text-xs font-bold uppercase text-muted-foreground'>Hành động</span>
    ),
    cell: () => (
      <div className='flex items-center gap-2'>
        <button className='text-xs font-medium text-blue-600 hover:underline dark:text-blue-400'>
          Sửa
        </button>
        <button className='text-xs font-medium text-red-500 hover:underline'>
          Xóa
        </button>
      </div>
    ),
    enableSorting: false,
    enableHiding: false,
  },
]
