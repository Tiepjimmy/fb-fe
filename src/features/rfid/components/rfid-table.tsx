import { useState } from 'react'
import {
  type SortingState,
  type VisibilityState,
  flexRender,
  getCoreRowModel,
  getFilteredRowModel,
  getPaginationRowModel,
  getSortedRowModel,
  useReactTable,
} from '@tanstack/react-table'
import {
  Table,
  TableBody,
  TableCell,
  TableHead,
  TableHeader,
  TableRow,
} from '@/components/ui/table'
import { Button } from '@/components/ui/button'
import { DataTablePagination } from '@/components/data-table'
import { cn } from '@/lib/utils'
import { Search, Download, CalendarDays } from 'lucide-react'
import { type RfidCard } from '../data/schema'
import { rfidColumns as columns } from './rfid-columns'

type Props = {
  data: RfidCard[]
}

export function RfidTable({ data }: Props) {
  const [rowSelection, setRowSelection] = useState({})
  const [columnVisibility, setColumnVisibility] = useState<VisibilityState>({})
  const [sorting, setSorting] = useState<SortingState>([])
  const [searchValue, setSearchValue] = useState('')
  const [statusFilter, setStatusFilter] = useState('all')
  const [usageFilter, setUsageFilter] = useState('all')
  const [filteredData, setFilteredData] = useState(data)

  function handleSearch() {
    const result = data.filter((row) => {
      const matchSearch =
        !searchValue ||
        (row.cardCode ?? row.uid ?? '').toLowerCase().includes(searchValue.toLowerCase())
      const matchStatus = statusFilter === 'all' || row.status === statusFilter
      const matchUsage = usageFilter === 'all' || row.usageType === usageFilter
      return matchSearch && matchStatus && matchUsage
    })
    setFilteredData(result)
  }

  function handleKeyDown(e: React.KeyboardEvent<HTMLInputElement>) {
    if (e.key === 'Enter') handleSearch()
  }

  // eslint-disable-next-line react-hooks/incompatible-library
  const table = useReactTable({
    data: filteredData,
    columns,
    state: {
      sorting,
      rowSelection,
      columnVisibility,
    },
    enableRowSelection: true,
    onRowSelectionChange: setRowSelection,
    onSortingChange: setSorting,
    onColumnVisibilityChange: setColumnVisibility,
    getCoreRowModel: getCoreRowModel(),
    getFilteredRowModel: getFilteredRowModel(),
    getPaginationRowModel: getPaginationRowModel(),
    getSortedRowModel: getSortedRowModel(),
  })

  const { rows } = table.getRowModel()

  return (
    <div className='flex flex-1 flex-col gap-4 font-sans'>
      {/* Filter Bar */}
      <div className='rounded-md border bg-card p-4'>
        <div className='flex flex-wrap items-end gap-3'>
          {/* Search */}
          <div className='relative min-w-[240px] flex-1'>
            <Search className='pointer-events-none absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-muted-foreground' />
            <input
              type='text'
              placeholder='Tìm mã thẻ'
              value={searchValue}
              onChange={(e) => setSearchValue(e.target.value)}
              onKeyDown={handleKeyDown}
              className='h-10 w-full rounded-md border border-input bg-background pl-9 pr-3 font-sans text-sm text-foreground placeholder:text-muted-foreground focus:outline-none focus:ring-2 focus:ring-ring'
            />
          </div>

          {/* Trạng thái */}
          <div className='flex flex-col gap-1'>
            <label className='font-sans text-sm font-medium text-foreground'>
              Trạng thái
            </label>
            <select
              value={statusFilter}
              onChange={(e) => setStatusFilter(e.target.value)}
              className='h-10 rounded-md border border-input bg-background px-3 font-sans text-sm text-foreground focus:outline-none focus:ring-2 focus:ring-ring'
            >
              <option value='all'>Tất cả</option>
              <option value='active'>Đang hoạt động</option>
              <option value='locked'>Bị khóa</option>
              <option value='unused'>Chưa sử dụng</option>
            </select>
          </div>

          {/* Loại sử dụng */}
          <div className='flex flex-col gap-1'>
            <label className='font-sans text-sm font-medium text-foreground'>
              Loại sử dụng
            </label>
            <select
              value={usageFilter}
              onChange={(e) => setUsageFilter(e.target.value)}
              className='h-10 rounded-md border border-input bg-background px-3 font-sans text-sm text-foreground focus:outline-none focus:ring-2 focus:ring-ring'
            >
              <option value='all'>Tất cả</option>
              <option value='monthly'>Gán vé tháng</option>
              <option value='single'>Gán vé lượt</option>
              <option value='none'>Chưa sử dụng</option>
            </select>
          </div>

          {/* Ngày tạo */}
          <div className='flex flex-col gap-1'>
            <label className='font-sans text-sm font-medium text-foreground'>
              Ngày tạo
            </label>
            <div className='flex h-10 min-w-[200px] cursor-pointer items-center gap-2 rounded-md border border-input bg-background px-3 font-sans text-sm text-muted-foreground hover:bg-muted/50 transition-colors'>
              <span className='flex-1'>Chọn khoảng thời gian</span>
              <CalendarDays className='h-4 w-4 shrink-0' />
            </div>
          </div>

          {/* Action Buttons */}
          <div className='flex items-end gap-2 self-end'>
            <Button variant='outline' size='default' onClick={handleSearch} className='gap-2'>
              <Search className='h-3.5 w-3.5' />
              Tìm kiếm
            </Button>
            <Button
              size='default'
              className='gap-2 bg-emerald-700 text-white hover:bg-emerald-800 dark:bg-emerald-700 dark:hover:bg-emerald-800'
            >
              <Download className='h-4 w-4' />
              Xuất Excel
            </Button>
          </div>
        </div>
      </div>

      {/* Table */}
      <div className='rounded-md border bg-card'>
        <div className='overflow-auto'>
          <Table>
            <TableHeader className='bg-muted/50'>
              {table.getHeaderGroups().map((headerGroup) => (
                <TableRow key={headerGroup.id} className='hover:bg-transparent'>
                  {headerGroup.headers.map((header) => (
                    <TableHead
                      key={header.id}
                      colSpan={header.colSpan}
                      className={cn(
                        'font-sans text-xs font-bold uppercase tracking-wide text-muted-foreground',
                        header.column.columnDef.meta?.className
                      )}
                    >
                      {header.isPlaceholder
                        ? null
                        : flexRender(
                            header.column.columnDef.header,
                            header.getContext()
                          )}
                    </TableHead>
                  ))}
                </TableRow>
              ))}
            </TableHeader>
            <TableBody>
              {rows.length ? (
                rows.map((row) => (
                  <TableRow
                    key={row.id}
                    data-state={row.getIsSelected() && 'selected'}
                    className='hover:bg-muted/30 transition-colors'
                  >
                    {row.getVisibleCells().map((cell) => (
                      <TableCell
                        key={cell.id}
                        className={cn(
                          'align-top py-3 font-sans',
                          cell.column.columnDef.meta?.className
                        )}
                      >
                        {flexRender(
                          cell.column.columnDef.cell,
                          cell.getContext()
                        )}
                      </TableCell>
                    ))}
                  </TableRow>
                ))
              ) : (
                <TableRow>
                  <TableCell
                    colSpan={columns.length}
                    className='h-24 text-center font-sans text-muted-foreground'
                  >
                    Không có dữ liệu.
                  </TableCell>
                </TableRow>
              )}
            </TableBody>
          </Table>
        </div>

        {/* Pagination */}
        <div className='border-t bg-muted/30'>
          <DataTablePagination table={table} />
        </div>
      </div>
    </div>
  )
}
