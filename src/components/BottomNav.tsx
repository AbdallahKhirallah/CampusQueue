import { BusFront, CircleUserRound, type LucideIcon } from 'lucide-react'
import { NavLink } from 'react-router-dom'
import { useApp } from '../state/context'
import { FilledPin } from './icons'

export function BottomNav() {
  const { t } = useApp()
  const items: { to: string; label: string; icon: LucideIcon | typeof FilledPin }[] = [
    { to: '/', label: t('home'), icon: CircleUserRound },
    { to: '/shuttle', label: t('shuttle'), icon: BusFront },
    { to: '/maps', label: t('maps'), icon: FilledPin },
  ]
  return (
    <nav className="absolute inset-x-4 bottom-[max(12px,env(safe-area-inset-bottom))] z-30 flex h-[66px] items-center justify-around rounded-full bg-brand/95 font-roboto shadow-lg shadow-brand/30 backdrop-blur">
      {items.map(({ to, label, icon: Icon }) => (
        <NavLink
          key={to}
          to={to}
          end={to === '/'}
          className="flex w-24 flex-col items-center gap-0.5 text-[13px] font-medium text-white"
        >
          {({ isActive }) => (
            <>
              <span
                className={`flex h-8 w-16 items-center justify-center rounded-full transition-colors ${
                  isActive ? 'bg-brand-dark' : ''
                }`}
              >
                <Icon size={22} />
              </span>
              {label}
            </>
          )}
        </NavLink>
      ))}
    </nav>
  )
}
