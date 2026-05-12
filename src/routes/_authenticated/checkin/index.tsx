import { createFileRoute } from '@tanstack/react-router'
import { CheckIn } from '@/features/checkin'
import { ConfigDrawer } from '@/components/config-drawer'
import { Header } from '@/components/layout/header'
import { ProfileDropdown } from '@/components/profile-dropdown'
import { Search } from '@/components/search'
import { ThemeSwitch } from '@/components/theme-switch'

function CheckInPage() {
  return (
    <>
      <Header>
        <Search />
        <div className='ms-auto flex items-center gap-3'>
          <ThemeSwitch />
          <ConfigDrawer />
          <ProfileDropdown />
        </div>
      </Header>
      <div className='flex h-[calc(100svh-4rem)] flex-col' data-layout='fixed'>
        <CheckIn />
      </div>
    </>
  )
}

export const Route = createFileRoute('/_authenticated/checkin/')({
  component: CheckInPage,
})
