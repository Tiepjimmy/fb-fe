import { Skeleton } from '@/components/ui/skeleton'
import { Card, CardContent, CardHeader } from '@/components/ui/card'

export function DashboardSkeleton() {
  return (
    <div className='className="space-y-4"'>
      <div className='grid gap-4 sm:grid-cols-2 lg:grid-cols-4'>
        {Array.from({ length: 4 }).map((_, i) => (
          <Card key={i}>
            <CardHeader className='flex flex-row items-center justify-between space-y-0 pb-2'>
              <Skeleton className='h-4 w-1/2' />
              <Skeleton className='h-4 w-4' />
            </CardHeader>
            <CardContent>
              <Skeleton className='h-8 w-3/4 mb-1' />
              <Skeleton className='h-3 w-1/2' />
            </CardContent>
          </Card>
        ))}
      </div>
      <div className='grid grid-cols-1 gap-4 lg:grid-cols-7'>
        <Card className='col-span-1 lg:col-span-4'>
          <CardHeader>
            <Skeleton className='h-6 w-1/4' />
          </CardHeader>
          <CardContent>
            <Skeleton className='h-[350px] w-full' />
          </CardContent>
        </Card>
        <Card className='col-span-1 lg:col-span-3'>
          <CardHeader>
            <Skeleton className='h-6 w-2/5 mb-2' />
            <Skeleton className='h-4 w-3/5' />
          </CardHeader>
          <CardContent className='space-y-8'>
            {Array.from({ length: 5 }).map((_, i) => (
              <div key={i} className='flex items-center gap-4'>
                <Skeleton className='h-9 w-9 rounded-full' />
                <div className='flex flex-1 flex-wrap items-center justify-between'>
                  <div className='space-y-1 w-full max-w-[150px]'>
                    <Skeleton className='h-4 w-3/4' />
                    <Skeleton className='h-3 w-full' />
                  </div>
                  <Skeleton className='h-4 w-16' />
                </div>
              </div>
            ))}
          </CardContent>
        </Card>
      </div>
    </div>
  )
}
