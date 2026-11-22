import { RefreshCw, Search, Settings } from 'lucide-react'
import { useState } from 'react'
import { CampusToggle } from '../components/CampusToggle'
import { RouteInputs } from '../components/RouteInputs'
import { ServiceRow } from '../components/ServiceRow'
import { SettingsSheet } from '../components/SettingsSheet'
import { TimeSelector } from '../components/TimeSelector'
import { SERVICES } from '../data/services'
import { useApp } from '../state/context'

export function HomePage() {
  const { t, campus, refresh, refreshing } = useApp()
  const [query, setQuery] = useState('')
  const [settingsOpen, setSettingsOpen] = useState(false)

  const q = query.trim().toLowerCase()
  const services = SERVICES.filter(
    (s) =>
      s.campus === campus &&
      (!q || s.name.toLowerCase().includes(q) || s.location.toLowerCase().includes(q) || s.category.includes(q)),
  )

  return (
    <div className="px-4 pt-[max(16px,env(safe-area-inset-top))]">
      <header className="flex justify-end gap-4 pb-4">
        <button aria-label={t('refresh')} onClick={refresh} className="rounded-full p-1.5 active:bg-neutral-100">
          <RefreshCw size={28} strokeWidth={2.2} className={refreshing ? 'animate-spin' : ''} />
        </button>
        <button aria-label={t('settings')} onClick={() => setSettingsOpen(true)} className="rounded-full p-1.5 active:bg-neutral-100">
          <Settings size={28} strokeWidth={2.2} />
        </button>
      </header>

      <div className="-mx-1">
        <CampusToggle />
      </div>

      <div className="mt-4 space-y-4">
        <TimeSelector />
        <RouteInputs />

        <label className="flex h-12 items-center rounded-full border border-neutral-300 px-5">
          <input
            type="search"
            value={query}
            onChange={(e) => setQuery(e.target.value)}
            placeholder={t('search')}
            className="min-w-0 flex-1 bg-transparent text-[16px] outline-none placeholder:text-neutral-400"
          />
          <Search size={20} className="text-neutral-800" />
        </label>

        <section className={`rounded-xl border border-neutral-200 px-4 transition-opacity ${refreshing ? 'opacity-50' : ''}`}>
          {services.length ? (
            <ul className="divide-y divide-neutral-200">
              {services.map((s) => <ServiceRow key={s.id} service={s} />)}
            </ul>
          ) : (
            <p className="py-8 text-center text-neutral-500">{t('noResults', { q: query })}</p>
          )}
        </section>
      </div>

      {settingsOpen && <SettingsSheet onClose={() => setSettingsOpen(false)} />}
    </div>
  )
}
