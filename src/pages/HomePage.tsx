import { RefreshCw, Search, Settings } from 'lucide-react'
import { useState } from 'react'
import { Link } from 'react-router-dom'
import { CampusToggle } from '../components/CampusToggle'
import { Collapsible } from '../components/Collapsible'
import { DemoPanel } from '../components/DemoPanel'
import { FitBadge } from '../components/FitBadge'
import { RouteInputs } from '../components/RouteInputs'
import { ServiceRow } from '../components/ServiceRow'
import { SettingsSheet } from '../components/SettingsSheet'
import { TimeSelector } from '../components/TimeSelector'
import { buildingById } from '../data/buildings'
import { SERVICES } from '../data/services'
import type { Category } from '../data/types'
import { formatTime } from '../lib/estimate'
import { useApp } from '../state/context'

const CATS: { id: Category | 'all'; key: 'catAll' | 'catFood' | 'catAdmin' | 'catAdvising' | 'catHealth' }[] = [
  { id: 'all', key: 'catAll' },
  { id: 'food', key: 'catFood' },
  { id: 'admin', key: 'catAdmin' },
  { id: 'advising', key: 'catAdvising' },
  { id: 'health', key: 'catHealth' },
]

export function HomePage() {
  const { t, nm, settings, campus, refresh, refreshing, loadError, lastUpdate, saved, evaluate } = useApp()
  const [query, setQuery] = useState('')
  const [cat, setCat] = useState<Category | 'all'>('all')
  const [settingsOpen, setSettingsOpen] = useState(false)

  const q = query.trim().toLowerCase()
  // Services of the other campus stay in the list with the M28 note ("needs the shuttle").
  const services = SERVICES.filter(
    (s) =>
      (cat === 'all' || s.category === cat) &&
      (!q || [s.name, s.nameFr ?? '', s.location, buildingById(s.building)?.nameFr ?? '', s.building].some((x) => x.toLowerCase().includes(q))),
  ).sort((a, b) => Number(a.campus !== campus) - Number(b.campus !== campus))
  const savedServices = SERVICES.filter((s) => saved.includes(s.id))

  return (
    <div className="px-4 pt-[max(16px,env(safe-area-inset-top))]">
      <header className="flex items-center justify-between gap-4 pb-4">
        <h1 className="text-[22px] font-semibold tracking-tight">CampusQueue</h1>
        <div className="flex gap-2">
          <button aria-label={t('refresh')} onClick={refresh} disabled={refreshing} className="flex h-11 w-11 items-center justify-center rounded-full active:bg-neutral-100">
            <RefreshCw size={26} strokeWidth={2.2} className={refreshing ? 'animate-spin' : ''} aria-hidden />
          </button>
          <button aria-label={t('settings')} onClick={() => setSettingsOpen(true)} className="flex h-11 w-11 items-center justify-center rounded-full active:bg-neutral-100">
            <Settings size={26} strokeWidth={2.2} aria-hidden />
          </button>
        </div>
      </header>

      <div className="-mx-1">
        <CampusToggle />
      </div>

      <div className="mt-4 space-y-4">
        <TimeSelector />
        <RouteInputs />

        <label className="flex h-12 items-center rounded-full border border-neutral-400 px-5">
          <span className="sr-only">{t('search')}</span>
          <input
            type="search"
            value={query}
            onChange={(e) => setQuery(e.target.value)}
            placeholder={t('search')}
            className="min-w-0 flex-1 bg-transparent text-[16px] outline-none placeholder:text-neutral-500"
          />
          <Search size={20} className="text-neutral-800" aria-hidden />
        </label>

        <div role="group" aria-label={t('categories')} className="-mx-4 flex gap-2 overflow-x-auto px-4 pb-1">
          {CATS.map((c) => (
            <button
              key={c.id}
              aria-pressed={cat === c.id}
              onClick={() => setCat(c.id)}
              className={`min-h-11 shrink-0 rounded-full px-4 text-[15px] ${cat === c.id ? 'bg-brand text-white' : 'bg-chip text-neutral-800'}`}
            >
              {t(c.key)}
            </button>
          ))}
        </div>

        {loadError && (
          <div role="alert" className="flex items-center justify-between gap-3 rounded-xl bg-nofit-banner px-4 py-3 text-[15px] text-nofit-accent">
            <span>{t('loadError', { t: formatTime(lastUpdate.getHours() * 60 + lastUpdate.getMinutes(), settings.lang) })}</span>
            <button onClick={refresh} className="min-h-11 shrink-0 rounded-lg border border-current px-4 font-semibold">{t('retry')}</button>
          </div>
        )}

        <section aria-busy={refreshing} className="rounded-xl border border-neutral-200 px-4">
          {refreshing ? (
            <div role="status">
              <p className="pt-3 text-[15px] text-neutral-600">{t('checking')}</p>
              <ul aria-hidden className="divide-y divide-neutral-200">
                {[0, 1, 2].map((i) => (
                  <li key={i} className="flex items-center gap-3 py-4">
                    <div className="flex-1 space-y-2">
                      <div className="h-4 w-2/3 animate-pulse rounded bg-neutral-200" />
                      <div className="h-3 w-1/2 animate-pulse rounded bg-neutral-200" />
                    </div>
                    <div className="h-7 w-16 animate-pulse rounded bg-neutral-200" />
                  </li>
                ))}
              </ul>
            </div>
          ) : services.length ? (
            <ul className="divide-y divide-neutral-200">
              {services.map((s) => <ServiceRow key={s.id} service={s} />)}
            </ul>
          ) : (
            <p className="py-8 text-center text-neutral-600">{t('noResults', { q: query })}</p>
          )}
        </section>

        {/* R1-06: secondary content is collapsed behind a clear heading. */}
        {savedServices.length > 0 && (
          <div className="rounded-xl border border-neutral-200 px-4">
            <Collapsible title={t('savedCount', { n: savedServices.length })}>
              <ul className="divide-y divide-neutral-200">
                {savedServices.map((s) => (
                  <li key={s.id}>
                    <Link to={`/service/${s.id}`} className="flex min-h-12 items-center justify-between gap-3 py-2 text-[16px]">
                      {nm(s)}
                      <FitBadge status={evaluate(s).status} />
                    </Link>
                  </li>
                ))}
              </ul>
            </Collapsible>
          </div>
        )}

        <DemoPanel />

        <footer className="pb-4 text-center text-sm text-neutral-600">
          <p>{t('footer')}</p>
          <p className="mt-1">{t('version')}</p>
        </footer>
      </div>

      {settingsOpen && <SettingsSheet onClose={() => setSettingsOpen(false)} />}
    </div>
  )
}
