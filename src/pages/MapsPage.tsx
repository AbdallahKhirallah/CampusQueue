import { Coffee, FileText, Stethoscope, X } from 'lucide-react'
import { useState } from 'react'
import { Link } from 'react-router-dom'
import { CampusToggle } from '../components/CampusToggle'
import { FitBadge } from '../components/FitBadge'
import { FilledPin } from '../components/icons'
import { TileMap, type MapMarker } from '../components/TileMap'
import { CAMPUS_CENTER } from '../data/buildings'
import { SERVICES } from '../data/services'
import type { Category, Service } from '../data/types'
import type { FitStatus } from '../lib/estimate'
import { statusLine } from '../lib/serviceText'
import { useApp } from '../state/context'

const CATEGORY_ICON: Record<Category, typeof Coffee> = { food: Coffee, admin: FileText, health: Stethoscope }
const STATUS_BG: Record<FitStatus, string> = {
  fits: 'bg-fit-accent',
  maybe: 'bg-[#d98a1f]',
  nofit: 'bg-nofit-accent',
}

function ServicePin({ service, status, active, onClick }: { service: Service; status: FitStatus; active: boolean; onClick: () => void }) {
  const Icon = CATEGORY_ICON[service.category]
  return (
    <button
      onClick={(e) => {
        e.stopPropagation()
        onClick()
      }}
      aria-label={service.name}
      className={`flex flex-col items-center transition-transform ${active ? 'scale-125' : ''}`}
    >
      <span className={`flex h-9 w-9 items-center justify-center rounded-full border-[3px] border-white text-white shadow-md ${STATUS_BG[status]}`}>
        <Icon size={17} strokeWidth={2.4} />
      </span>
      <span className="mt-0.5 max-w-28 truncate rounded bg-white/85 px-1 text-[11px] font-semibold text-neutral-800">
        {service.shortName ?? service.name}
      </span>
    </button>
  )
}

export function MapsPage() {
  const { t, campus, evaluate, from, to, settings } = useApp()
  const [selectedId, setSelectedId] = useState<string | null>(null)
  const services = SERVICES.filter((s) => s.campus === campus)
  const selected = services.find((s) => s.id === selectedId) ?? null

  const markers: MapMarker[] = [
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
        bottomInset={selected ? 200 : 90}
        className="h-full w-full"
        zoomLabels={{ in: t('zoomIn'), out: t('zoomOut'), recenter: t('recenter') }}
      />

      <div className="absolute inset-x-4 top-[max(16px,env(safe-area-inset-top))] z-20" onClick={(e) => e.stopPropagation()}>
        <CampusToggle compact />
      </div>

      {selected && ev && (
        <div
          onClick={(e) => e.stopPropagation()}
          className="animate-sheet-up absolute inset-x-4 bottom-[96px] z-20 rounded-2xl bg-white p-4 shadow-xl"
        >
          <div className="flex items-start gap-3">
            <div className="min-w-0 flex-1">
              <p className="text-[17px] font-semibold">{selected.name}</p>
              <p className="text-sm text-neutral-500">{selected.location}</p>
              <p className="mt-1 text-sm text-neutral-500">{statusLine(ev, t, settings.lang)}</p>
            </div>
            <FitBadge status={ev.status} />
            <button aria-label={t('close')} onClick={() => setSelectedId(null)} className="-mt-1 -mr-1 p-1 text-neutral-400">
              <X size={18} />
            </button>
          </div>
          <Link
            to={`/service/${selected.id}`}
            className="mt-3 block rounded-lg bg-brand py-2.5 text-center font-medium text-white active:bg-brand-dark"
          >
            {t('viewDetails')}
          </Link>
        </div>
      )}
    </div>
  )
}
