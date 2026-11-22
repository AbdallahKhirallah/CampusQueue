import type { Campus } from '../data/types'
import { useApp } from '../state/context'

export function CampusToggle({ compact = false }: { compact?: boolean }) {
  const { campus, setCampus, t } = useApp()
  const options: { id: Campus; label: string }[] = [
    { id: 'SGW', label: t('campusSGW') },
    { id: 'LOY', label: t('campusLOY') },
  ]
  return (
    <div
      role="tablist"
      className={`flex font-roboto ${compact ? 'overflow-hidden rounded-xl shadow-md' : 'border-b border-neutral-400'}`}
    >
      {options.map((o) => {
        const active = campus === o.id
        return (
          <button
            key={o.id}
            role="tab"
            aria-selected={active}
            onClick={() => setCampus(o.id)}
            className={`relative flex-1 font-medium transition-colors ${compact ? 'py-2.5 text-sm' : 'py-3.5 text-[15px]'} ${
              active ? 'bg-brand-tab text-white' : 'bg-neutral-200 text-neutral-500'
            }`}
          >
            {o.label}
            {active && <span className="absolute bottom-0 left-1/2 h-[3px] w-24 -translate-x-1/2 rounded-t bg-white" />}
          </button>
        )
      })}
    </div>
  )
}
