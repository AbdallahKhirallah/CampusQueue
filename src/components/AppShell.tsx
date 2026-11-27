import { Outlet, useLocation } from 'react-router-dom'
import { BottomNav } from './BottomNav'
import { Toast } from './Toast'

/**
 * Phone-sized frame. On a phone it fills the screen; on a desktop browser it's centered
 * like a device so the mobile layout can still be demoed.
 */
export function AppShell() {
  const { pathname } = useLocation()
  const isDetail = pathname.startsWith('/service/')
  const isMap = pathname === '/maps'

  return (
    <div className="flex h-dvh items-center justify-center sm:py-6">
      <div className="relative flex h-full w-full max-w-[430px] flex-col overflow-hidden bg-white sm:max-h-[900px] sm:rounded-[40px] sm:shadow-2xl sm:ring-8 sm:ring-neutral-900">
        <main
          key={pathname}
          className={`no-scrollbar animate-fade-in flex-1 ${isMap ? 'overflow-hidden' : 'overflow-y-auto pb-28'} ${isDetail ? 'pb-6' : ''}`}
        >
          <Outlet />
        </main>
        {!isDetail && <BottomNav />}
        <Toast raised={!isDetail} />
        <div id="overlay-root" className="pointer-events-none absolute inset-0 z-40" />
      </div>
    </div>
  )
}
