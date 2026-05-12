import { Skeleton } from '@/components/ui/skeleton'

interface DataTableSkeletonProps {
  columnCount?: number
  rowCount?: number
}

export function DataTableSkeleton({
  columnCount = 5,
  rowCount = 10,
}: DataTableSkeletonProps) {
  return (
    <div className='w-full space-y-3 overflow-auto'>
      <div className='flex items-center justify-between py-4'>
        <Skeleton className='h-10 w-[250px]' />
        <Skeleton className='h-10 w-[100px]' />
      </div>
      <div className='rounded-md border'>
        <div className='flex h-12 items-center border-b px-4'>
          {Array.from({ length: columnCount }).map((_, i) => (
            <Skeleton key={i} className='h-4 w-[100px] flex-1 mr-4' />
          ))}
        </div>
        {Array.from({ length: rowCount }).map((_, i) => (
          <div key={i} className='flex h-14 items-center border-b px-4'>
            {Array.from({ length: columnCount }).map((_, j) => (
              <Skeleton key={j} className='h-4 w-[100px] flex-1 mr-4' />
            ))}
          </div>
        ))}
      </div>
      <div className='flex items-center justify-between py-4'>
        <Skeleton className='h-8 w-[200px]' />
        <div className='flex space-x-2'>
          <Skeleton className='h-8 w-8' />
          <Skeleton className='h-8 w-8' />
          <Skeleton className='h-8 w-8' />
        </div>
      </div>
    </div>
  )
}
