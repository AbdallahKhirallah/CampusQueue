import { BusFront } from 'lucide-react'
import { useEffect, useState } from 'react'
import { BUS_STOPS, LOY_DEPARTURES, SGW_DEPARTURES, SHUTTLE_ROUTE } from '../data/shuttle'
import { activeBuses, isServiceDay, nextIndex } from '../lib/shuttle'
import { formatClock, getNow, toMinutes } from '../lib/time'
import { useApp } from '../state/context'
import { TileMap, type MapMarker } from './TileMap'

function CampusLabel({ text }: { text: string }) {
  return <span className="block rounded-sm bg-[#912338] px-1.5 py-0.5 text-sm font-bold tracking-tight text-white shadow">{text}</span>
}

function BusMarker() {
  return (
    <span className="flex flex-col items-center drop-shadow">
      <span className="flex h-8 w-8 items-center justify-center rounded-md bg-neutral-900 text-white">
        <BusFront size={20} />
      </span>
      <span className="h-0 w-0 border-x-[6px] border-t-[7px] border-x-transparent border-t-neutral-900" />
    </span>
  )
}

export function ShuttleTracker() {
  const { t, settings } = useApp()
  const [now, setNow] = useState(getNow)
  useEffect(() => {
    const id = window.setInterval(() => setNow(getNow()), 1000)
    return () => window.clearInterval(id)
  }, [])

  const buses = activeBuses(now)
  const markers: MapMarker[] = [
    { id: 'sgw', pos: BUS_STOPS.SGW.pos, anchor: 'center', node: <CampusLabel text="SGW" /> },
    { id: 'loy', pos: BUS_STOPS.LOY.pos, anchor: 'center', node: <CampusLabel text="LOY" /> },
    // Buses heading to SGW are nudged right so two buses passing each other stay visible.
    ...buses.map((b) => ({ id: b.id, pos: b.pos, z: 2, node: <span className={b.heading === 'SGW' ? 'block pl-9' : 'block pr-9'}><BusMarker /></span> })),
  ]

  const iL = nextIndex(LOY_DEPARTURES, now)
  const iS = nextIndex(SGW_DEPARTURES, now)
  const candidates = [
    iS >= 0 && { c: 'SGW', m: toMinutes(SGW_DEPARTURES[iS]) },
    iL >= 0 && { c: 'LOY', m: toMinutes(LOY_DEPARTURES[iL]) },
  ].filter(Boolean) as { c: string; m: number }[]
  const next = candidates.sort((a, b) => a.m - b.m)[0]

  return (
    <div>
      <TileMap
        center={{ lat: 45.4777, lng: -73.6087 }}
        zoom={12}
        markers={markers}
        path={SHUTTLE_ROUTE}
        className="-mx-2 h-[420px] rounded-2xl"
        zoomLabels={{ in: t('zoomIn'), out: t('zoomOut'), recenter: t('recenter') }}
      />
      <p className="mt-3 flex items-center gap-2 text-xs font-medium tracking-wide text-neutral-500 uppercase">
        <span className="h-2 w-2 animate-pulse rounded-full bg-red-500" />
        {t('trackerNote')}
      </p>
      {!isServiceDay(now) ? (
        <p className="mt-2 text-[15px] text-neutral-600">{t('noService')}</p>
      ) : (
        <ul className="mt-2 space-y-2">
          {buses.map((b) => (
            <li key={b.id} className="flex items-center gap-3 rounded-xl bg-card px-4 py-2.5 text-[15px]">
              <BusFront size={18} />
              <span className="font-medium">{b.heading === 'LOY' ? t('toLoyola') : t('toSGW')}</span>
              <span className="ml-auto text-neutral-600">{t('arrivesIn', { n: b.eta })}</span>
            </li>
          ))}
          {!buses.length && <li className="text-[15px] text-neutral-600">{t('noBuses')}</li>}
          {next && (
            <li className="text-[15px] text-neutral-600">
              {t('nextDeparture', { t: formatClock(next.m, settings.lang), c: next.c })}
            </li>
          )}
        </ul>
      )}
    </div>
  )
}
