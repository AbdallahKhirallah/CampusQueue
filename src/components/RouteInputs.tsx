import { Check, LoaderCircle, LocateFixed, MapPin, Navigation } from 'lucide-react'
import { useState } from 'react'
import { buildingsFor, MOCK_GPS } from '../data/buildings'
import type { Building } from '../data/types'
import { distanceMeters } from '../lib/geo'
import { useApp } from '../state/context'
import { BottomSheet } from './Overlay'

const label = (b: Building | null) => (b ? `${b.name} (${b.code})` : null)
const FLOORS = [0, 1, 2, 3, 4, 5, 6, 7, 8, 9]

/** "Current location" → "next class" fields from the prototype. */
export function RouteInputs() {
  const { t, from, to, fromFloor } = useApp()
  const [editing, setEditing] = useState<'from' | 'to' | null>(null)

  const field = 'flex h-12 w-full items-center gap-3 rounded-full border border-neutral-200 px-4 text-left text-[15px] shadow-[0_1px_2px_rgba(0,0,0,0.05)] active:bg-neutral-50'

  return (
    <div className="space-y-0">
      <p id="from-label" className="mb-1 pl-2 text-sm font-medium text-neutral-800">{t('fromLabel')}</p>
      <button className={field} onClick={() => setEditing('from')} aria-labelledby="from-label from-value" aria-describedby={from ? undefined : 'from-err'}>
        <LocateFixed size={22} className="shrink-0 text-[#3a9a4d]" aria-hidden />
        <span id="from-value" className={from ? 'truncate' : 'text-neutral-600'}>
          {from ? `${label(from)}, ${fromFloor === 0 ? t('groundFloor') : t('floorN', { n: fromFloor })}` : t('fromPlaceholder')}
        </span>
      </button>
      {!from && <p id="from-err" className="mt-1 pl-2 text-sm font-semibold text-nofit">⚠ {t('enterWhere')}</p>}
      <div className="flex h-9 flex-col justify-center gap-[5px] pl-[25px]" aria-hidden>
        {[0, 1, 2].map((i) => <span key={i} className="h-[4px] w-[4px] rounded-full bg-neutral-800" />)}
      </div>
      <p id="to-label" className="sr-only">{t('classBuilding')}</p>
      <button className={field} onClick={() => setEditing('to')} aria-labelledby="to-label to-value">
        <MapPin size={22} className="shrink-0 text-[#8f2a2a]" aria-hidden />
        <span id="to-value" className={to ? 'truncate' : 'text-neutral-600'}>{label(to) ?? t('toPlaceholder')}</span>
      </button>
      {editing && <LocationSheet which={editing} onClose={() => setEditing(null)} />}
    </div>
  )
}

function LocationSheet({ which, onClose }: { which: 'from' | 'to'; onClose: () => void }) {
  const { t, campus, from, to, fromFloor, setRoute, setFromFloor, showToast } = useApp()
  const [floor, setFloor] = useState(fromFloor)
  const [locating, setLocating] = useState(false)
  const selected = which === 'from' ? from : to
  const buildings = buildingsFor(campus)

  const choose = (id: string) => {
    setRoute(which, id)
    if (which === 'from') setFromFloor(floor)
    onClose()
  }

  // Simulated GPS fix: wait a moment, then snap to the nearest campus building.
  const locate = () => {
    setLocating(true)
    window.setTimeout(() => {
      const gps = MOCK_GPS[campus]
      const nearest = [...buildings].sort((a, b) => distanceMeters(a.pos, gps) - distanceMeters(b.pos, gps))[0]
      setRoute('from', nearest.id)
      setFromFloor(floor)
      showToast(t('locatedAt', { b: nearest.name }))
      onClose()
    }, 1100)
  }

  return (
    <BottomSheet onClose={onClose} label={which === 'from' ? t('whereNow') : t('whereNext')}>
      <h2 className="mb-3 text-xl font-semibold">{which === 'from' ? t('whereNow') : t('whereNext')}</h2>
      {which === 'from' && (
        <button
          onClick={locate}
          disabled={locating}
          className="mb-2 flex w-full items-center gap-3 rounded-xl bg-brand/8 px-4 py-3 text-left font-medium text-brand-tab"
        >
          {locating ? <LoaderCircle size={20} className="animate-spin" /> : <Navigation size={20} />}
          {locating ? t('locating') : t('useLocation')}
        </button>
      )}
      {which === 'from' && (
        <label className="mb-2 flex items-center justify-between gap-3 text-[15px]">
          {t('floorQuestion')}
          <select value={floor} onChange={(e) => setFloor(Number(e.target.value))} className="min-h-11 rounded-lg border border-neutral-300 bg-white px-3">
            {FLOORS.map((f) => <option key={f} value={f}>{f === 0 ? t('groundFloor') : t('floorN', { n: f })}</option>)}
          </select>
        </label>
      )}
      <ul className="divide-y divide-neutral-100">
        {buildings.map((b) => (
          <li key={b.id}>
            <button onClick={() => choose(b.id)} className="flex min-h-12 w-full items-center gap-3 py-3 text-left active:bg-neutral-50" aria-current={selected?.id === b.id ? 'true' : undefined}>
              <span className="flex h-9 w-9 shrink-0 items-center justify-center rounded-lg bg-[#912338] text-xs font-bold text-white">
                {b.code}
              </span>
              <span className="flex-1">{b.name}</span>
              {selected?.id === b.id && <Check size={20} className="text-brand-tab" />}
            </button>
          </li>
        ))}
      </ul>
    </BottomSheet>
  )
}
