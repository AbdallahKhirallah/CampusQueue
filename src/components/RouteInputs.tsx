import { Check, ChevronRight, LoaderCircle, LocateFixed, MapPin, Navigation } from 'lucide-react'
import { useState } from 'react'
import { buildingsFor, floorsOf, MOCK_GPS } from '../data/buildings'
import type { Building } from '../data/types'
import { distanceMeters } from '../lib/geo'
import { useApp } from '../state/context'
import { BottomSheet } from './Overlay'


/**
 * "From" (current building and floor) → "To" (next class building).
 * R1-06: shown as a card with the same border, spacing and type as the time card on Home.
 */
export function RouteInputs() {
  const { t, nm, from, to, fromFloor } = useApp()
  const label = (b: Building | null) => (b ? `${nm(b)} (${b.code})` : null)
  const [editing, setEditing] = useState<'from' | 'to' | null>(null)

  const field = 'flex min-h-14 w-full items-center gap-3 rounded-md bg-chip/60 px-3 py-2 text-left active:bg-chip'
  const small = 'block text-sm text-neutral-600'

  return (
    <section aria-labelledby="route-h" className="rounded-lg border border-neutral-200 px-4 pt-3 pb-3 shadow-[0_1px_3px_rgba(0,0,0,0.06)]">
      <h2 id="route-h" className="text-[15px] font-medium">{t('routeTitle')}</h2>
      <div className="mt-2 space-y-2">
        <button className={field} onClick={() => setEditing('from')} aria-labelledby="from-label from-value" aria-describedby={from ? undefined : 'from-err'}>
          <LocateFixed size={22} className="shrink-0 text-[#3a7d44]" aria-hidden />
          <span className="min-w-0 flex-1">
            <span id="from-label" className={small}>{t('fromLabel')}</span>
            <span id="from-value" className={`block truncate text-[16px] ${from ? 'font-medium' : 'text-neutral-600'}`}>
              {from ? `${label(from)}, ${fromFloor === 0 ? t('groundFloor') : t('floorN', { n: fromFloor })}` : t('fromPlaceholder')}
            </span>
          </span>
          <ChevronRight size={20} className="shrink-0 text-neutral-500" aria-hidden />
        </button>
        {!from && <p id="from-err" className="pl-1 text-sm font-semibold text-nofit">⚠ {t('enterWhere')}</p>}
        <button className={field} onClick={() => setEditing('to')} aria-labelledby="to-label to-value">
          <MapPin size={22} className="shrink-0 text-[#8f2a2a]" aria-hidden />
          <span className="min-w-0 flex-1">
            <span id="to-label" className={small}>{t('toLabel')}</span>
            <span id="to-value" className={`block truncate text-[16px] ${to ? 'font-medium' : 'text-neutral-600'}`}>{label(to) ?? t('toPlaceholder')}</span>
          </span>
          <ChevronRight size={20} className="shrink-0 text-neutral-500" aria-hidden />
        </button>
      </div>
      {editing && <LocationSheet which={editing} onClose={() => setEditing(null)} />}
    </section>
  )
}

function LocationSheet({ which, onClose }: { which: 'from' | 'to'; onClose: () => void }) {
  const { t, nm, campus, from, to, fromFloor, setRoute, setFromFloor, showToast } = useApp()
  const [pick, setPick] = useState<Building | null>(which === 'from' ? from : to)
  const [floor, setFloor] = useState(fromFloor)
  const [locating, setLocating] = useState(false)
  const buildings = buildingsFor(campus)

  const saveFrom = (b: Building, f: number) => {
    setRoute('from', b.id)
    setFromFloor(f)
    onClose()
  }

  const choose = (b: Building) => {
    if (which === 'to') {
      setRoute('to', b.id)
      return onClose()
    }
    // R1-05: pick the building, then any of its floors.
    if (pick?.id !== b.id) setFloor(0)
    setPick(b)
  }

  // Simulated GPS fix: wait a moment, then snap to the nearest campus building.
  const locate = () => {
    setLocating(true)
    window.setTimeout(() => {
      const gps = MOCK_GPS[campus]
      const nearest = [...buildings].sort((a, b) => distanceMeters(a.pos, gps) - distanceMeters(b.pos, gps))[0]
      showToast(t('locatedAt', { b: nm(nearest) }))
      saveFrom(nearest, 0)
    }, 1100)
  }

  return (
    <BottomSheet onClose={onClose} label={which === 'from' ? t('whereNow') : t('whereNext')}>
      <h2 className="mb-3 text-xl font-semibold">{which === 'from' ? t('whereNow') : t('whereNext')}</h2>
      {which === 'from' && (
        <button
          onClick={locate}
          disabled={locating}
          className="mb-2 flex min-h-12 w-full items-center gap-3 rounded-xl bg-brand/8 px-4 py-3 text-left font-medium text-brand-tab"
        >
          {locating ? <LoaderCircle size={20} className="animate-spin" aria-hidden /> : <Navigation size={20} aria-hidden />}
          {locating ? t('locating') : t('useLocation')}
        </button>
      )}
      <ul className="divide-y divide-neutral-100">
        {buildings.map((b) => {
          const selected = pick?.id === b.id
          return (
            <li key={b.id}>
              <button
                onClick={() => choose(b)}
                className="flex min-h-12 w-full items-center gap-3 py-3 text-left active:bg-neutral-50"
                aria-pressed={which === 'from' ? selected : undefined}
                aria-current={which === 'to' && selected ? 'true' : undefined}
              >
                <span className="flex h-9 w-9 shrink-0 items-center justify-center rounded-lg bg-[#912338] text-xs font-bold text-white">{b.code}</span>
                <span className="flex-1">{nm(b)}</span>
                {selected && <Check size={20} className="text-brand-tab" aria-hidden />}
              </button>
              {which === 'from' && selected && (
                <div className="animate-fade-in pb-3">
                  <p id={`floor-q-${b.id}`} className="mb-2 text-[15px] font-medium">{t('chooseFloor', { b: nm(b) })}</p>
                  <div role="group" aria-labelledby={`floor-q-${b.id}`} className="grid grid-cols-5 gap-2">
                    {floorsOf(b).map((f) => (
                      <button
                        key={f}
                        aria-pressed={floor === f}
                        aria-label={f === 0 ? t('groundFloor') : t('floorN', { n: f })}
                        onClick={() => saveFrom(b, f)}
                        className={`min-h-11 rounded-md text-[15px] ${floor === f ? 'bg-brand text-white' : 'bg-chip text-neutral-800 active:bg-neutral-300'}`}
                      >
                        {f === 0 ? t('groundShort') : f}
                      </button>
                    ))}
                  </div>
                </div>
              )}
            </li>
          )
        })}
      </ul>
    </BottomSheet>
  )
}
