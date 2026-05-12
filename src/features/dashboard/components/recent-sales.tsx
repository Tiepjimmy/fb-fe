import { Avatar, AvatarFallback, AvatarImage } from '@/components/ui/avatar'
import { type RecentSale } from '@/api/dashboard'

interface RecentSalesProps {
  data?: RecentSale[]
}

export function RecentSales({ data = [] }: RecentSalesProps) {
  return (
    <div className='space-y-8'>
      {data.map((sale) => {
        const fallback = sale.name
          .split(' ')
          .map((n) => n[0])
          .join('')
          .substring(0, 2)
          .toUpperCase()

        return (
          <div key={sale.id} className='flex items-center gap-4'>
            <Avatar className='h-9 w-9'>
              <AvatarImage src={sale.avatarUrl || ''} alt='Avatar' />
              <AvatarFallback>{fallback}</AvatarFallback>
            </Avatar>
            <div className='flex flex-1 flex-wrap items-center justify-between'>
              <div className='space-y-1'>
                <p className='text-sm leading-none font-medium'>{sale.name}</p>
                <p className='text-sm text-muted-foreground'>{sale.email}</p>
              </div>
              <div className='font-medium'>
                +${sale.amount.toLocaleString(undefined, { minimumFractionDigits: 2 })}
              </div>
            </div>
          </div>
        )
      })}
    </div>
  )
}
