import { Coffee, FileText, GraduationCap, Stethoscope, X } from 'lucide-react'
import { useState } from 'react'
import { Link } from 'react-router-dom'
import { CampusToggle } from '../components/CampusToggle'
import { FitBadge } from '../components/FitBadge'
import { FilledPin } from '../components/icons'
import { TileMap, type MapMarker } from '../components/TileMap'
import { buildingById, CAMPUS_CENTER, landmarksFor, type Landmark } from '../data/buildings'
import { SERVICES } from '../data/services'
import type { Category, Service } from '../data/types'
import type { FitStatus } from '../lib/estimate'
import { WALK_PAIRS } from '../data/walking'
import { directions } from '../lib/directions'
import { makeWalk } from '../lib/estimate'
import { statusLine } from '../lib/serviceText'
import { useApp } from '../state/context'

const CATEGORY_ICON: Record<Category, typeof Coffee> = { food: Coffee, admin: FileText, advising: GraduationCap, health: Stethoscope }
const STATUS_BG: Record<FitStatus | 'none', string> = {
  fits: 'bg-fit-accent',
  maybe: 'bg-[#a8681f]',
  nofit: 'bg-nofit-accent',
  none: 'bg-neutral-600',
}

function ServicePin({ service, status, active, onClick }: { service: Service; status: FitStatus | null; active: boolean; onClick: () => void }) {
  const { nm } = useApp()
  const Icon = CATEGORY_ICON[service.category]
  return (
    <button
      onClick={(e) => {
        e.stopPropagation()
        onClick()
      }}
      aria-label={nm(service)}
      className={`flex flex-col items-center transition-transform ${active ? 'scale-125' : ''}`}
    >
      <span className={`flex h-9 w-9 items-center justify-center rounded-full border-[3px] border-white text-white shadow-md ${STATUS_BG[status ?? 'none']}`}>
        <Icon size={17} strokeWidth={2.4} aria-hidden />
      </span>
      <span className="mt-0.5 max-w-28 truncate rounded bg-white/85 px-1 text-[11px] font-semibold text-neutral-800">
        {nm(service, true)}
      </span>
    </button>
  )
}

/** R2-04: main building as a landmark: square code tile + name, grey, no verdict, not a control. */
function LandmarkTag({ b }: { b: Landmark }) {
  const { nm, t } = useApp()
  return (
    <span role="img" aria-label={t('landmarkLabel', { b: nm(b), c: b.code })} className="pointer-events-none flex flex-col items-center pb-5">
      <span className="flex items-center gap-1 rounded-md bg-white/90 py-0.5 pr-1.5 pl-0.5 shadow-sm ring-1 ring-neutral-400">
      <span className="flex h-5 min-w-5 items-center justify-center rounded-sm bg-neutral-700 px-0.5 text-[10px] font-bold text-white">{b.code}</span>
      <span className="max-w-36 truncate text-[10px] font-medium text-neutral-800">{nm(b)}</span>
      </span>
      <span className="h-2 w-px bg-neutral-500" />
    </span>
  )
}

export function MapsPage() {
  const { t, nm, campus, evaluate, from, fromFloor, to, settings, now } = useApp()
  const [selectedId, setSelectedId] = useState<string | null>(null)
  const services = SERVICES.filter((s) => s.campus === campus)
  const walk = makeWalk(WALK_PAIRS)
  const selected = services.find((s) => s.id === selectedId) ?? null

  const markers: MapMarker[] = [
    ...landmarksFor(campus).map((b) => ({ id: `lm-${b.code}`, pos: b.pos, anchor: 'bottom' as const, z: 1, node: <LandmarkTag b={b} /> })),
    ...services.map((s) => ({
      id: s.id,
      pos: s.pos,
      anchor: 'center' as const,
      z: s.id === selectedId ? 5 : 2,
      node: <ServicePin service={s} status={evaluate(s).status} active={s.id === selectedId} onClick={() => setSelectedId(s.id)} />,
    })),
  ]
  if (from)
    markers.push({
      id: 'me',
      pos: from.pos,
      anchor: 'center',
      z: 3,
      node: (
        <span className="relative flex h-5 w-5" title={t('youAreHere')}>
          <span className="absolute inset-0 animate-ping rounded-full bg-blue-400 opacity-60" />
          <span className="relative h-5 w-5 rounded-full border-[3px] border-white bg-blue-600 shadow" />
        </span>
      ),
    })
  if (to)
    markers.push({
      id: 'class',
      pos: to.pos,
      z: 3,
      node: <FilledPin size={34} className="text-[#8f2a2a] drop-shadow" />,
    })

  const ev = selected ? evaluate(selected) : null

  return (
    <div className="relative h-full" onClick={() => setSelectedId(null)}>
      <TileMap
        key={campus}
        center={CAMPUS_CENTER[campus]}
        zoom={17}
        markers={markers}
        path={selected && from && from.campus === selected.campus ? [from.pos, selected.pos] : undefined}
        bottomInset={selected ? 340 : 150}
        className="h-full w-full"
        zoomLabels={{ in: t('zoomIn'), out: t('zoomOut'), recenter: t('recenter') }}
      />

      <div className="absolute inset-x-4 top-[max(16px,env(safe-area-inset-top))] z-20 space-y-2" onClick={(e) => e.stopPropagation()}>
        <CampusToggle compact />
        <label className="flex items-center gap-2 rounded-xl bg-white/95 px-3 text-[15px] shadow-md">
          <span className="font-medium">{t('destination')}</span>
          <select
            value={selectedId ?? ''}
            onChange={(e) => setSelectedId(e.target.value || null)}
            className="min-h-11 min-w-0 flex-1 bg-transparent"
          >
            <option value="">{t('chooseBuilding')}</option>
            {services.map((s) => <option key={s.id} value={s.id}>{nm(s)}</option>)}
          </select>
        </label>
      </div>
      {!selected && (
        <p className="absolute inset-x-4 bottom-[96px] z-20 rounded-xl bg-white/95 px-4 py-2 text-sm text-neutral-700 shadow" onClick={(e) => e.stopPropagation()}>
          {t('mapNote')} {t('landmarkNote')}
        </p>
      )}

      {selected && ev && (
        <div
          onClick={(e) => e.stopPropagation()}
          className="animate-sheet-up absolute inset-x-4 bottom-[96px] z-20 max-h-[55%] overflow-y-auto rounded-2xl bg-white p-4 shadow-xl"
        >
          <div className="flex items-start gap-3">
            <div className="min-w-0 flex-1">
              <p className="text-[17px] font-semibold">{nm(selected)}</p>
              <p className="text-sm text-neutral-600">{buildingById(selected.building) ? nm(buildingById(selected.building)!) : selected.location}, {selected.floor === 0 ? t('groundFloor') : t('floorN', { n: selected.floor })}</p>
              <p className="mt-1 text-sm text-neutral-600">{statusLine(selected, ev, now, t, settings.lang)}</p>
            </div>
            <FitBadge status={ev.status} />
            <button aria-label={t('close')} onClick={() => setSelectedId(null)} className="-mt-2 -mr-2 flex h-11 w-11 items-center justify-center text-neutral-600">
              <X size={18} aria-hidden />
            </button>
          </div>
          <h2 className="mt-3 text-[15px] font-semibold">{t('directions')}</h2>
          <ol className="mt-1 list-decimal space-y-1 pl-5 text-[15px] leading-snug">
            {directions(selected, from, fromFloor, from ? walk(from.id, selected.building) : null, t, nm).map((d) => <li key={d}>{d}</li>)}
          </ol>
          <Link
            to={`/service/${selected.id}`}
            className="mt-3 block min-h-11 rounded-lg bg-brand py-2.5 text-center font-medium text-white active:bg-brand-dark"
          >
            {t('viewDetails')}
          </Link>
        </div>
      )}
    </div>
  )
}
