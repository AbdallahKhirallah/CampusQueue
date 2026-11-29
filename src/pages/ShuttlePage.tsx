import { useEffect, useState } from 'react'
import { Card } from '../components/Card'
import { Collapsible } from '../components/Collapsible'
import { BottomSheet } from '../components/Overlay'
import { ShuttleTracker } from '../components/ShuttleTracker'
import { delayFor, LOY_DEPARTURES, SGW_DEPARTURES } from '../data/shuttle'
import { formatTime } from '../lib/estimate'
import { isServiceDay, nextIndex } from '../lib/shuttle'
import { getNow, minutesOfDay, toMinutes } from '../lib/time'
import { useApp } from '../state/context'

function Pin() {
  return <span className="mr-2 inline-block text-[15px]" aria-hidden>📍</span>
}

export function ShuttlePage() {
  const { t, list } = useApp()
  const [rulesOpen, setRulesOpen] = useState(false)

  return (
    <div className="px-6 pt-[max(40px,env(safe-area-inset-top))]">
      <h1 className="text-[30px] font-semibold tracking-tight">{t('shuttleTitle')}</h1>
      <button onClick={() => setRulesOpen(true)} className="mt-1 ml-3 text-[15px] font-semibold">
        * <span className="underline underline-offset-2">{t('rules')}</span>
      </button>

      <Card className="mt-4">
        <h2 className="mb-2 text-[19px] font-medium">{t('busStops')}</h2>
        <p className="text-[16px] leading-snug"><Pin />{t('stopSGW')}</p>
        <p className="mt-3 text-[16px] leading-snug"><Pin />{t('stopLOY')}</p>
      </Card>

      <NextDepartures />

      <div className="mt-4 px-2">
        <Collapsible title={t('fallDepartures')}>
          <DepartureTable />
        </Collapsible>
        <Collapsible title={t('shuttleTracker')}>
          <ShuttleTracker />
        </Collapsible>
      </div>

      {rulesOpen && (
        <BottomSheet onClose={() => setRulesOpen(false)} label={t('rules')}>
          <h2 className="mb-3 text-2xl font-semibold">{t('rules')}</h2>
          <ul className="list-disc space-y-2 pl-5 text-[15px] leading-relaxed text-neutral-700">
            {list('rulesItems').map((r) => <li key={r}>{r}</li>)}
          </ul>
          <button onClick={() => setRulesOpen(false)} className="mt-6 w-full rounded-lg bg-brand py-3 font-medium text-white">
            {t('close')}
          </button>
        </BottomSheet>
      )}
    </div>
  )
}

/** "Next departures" with on time / delayed in words (spec M27). */
function NextDepartures() {
  const { t, now, settings } = useApp()
  const cur = Math.floor(minutesOfDay(now))
  const block = (c: 'SGW' | 'LOY', deps: string[]) => {
    const next = deps
      .map((d, i) => ({ m: toMinutes(d), delay: delayFor(c, i) }))
      .filter((d) => d.m + d.delay >= cur)
      .slice(0, 2)
    return (
      <div className="mt-2">
        <h3 className="text-[16px] font-semibold">{t('fromCampus', { c: c === 'LOY' ? 'Loyola' : 'SGW' })}</h3>
        {isServiceDay(now) && next.length ? (
          <ul>
            {next.map((d) => (
              <li key={d.m} className="flex justify-between py-1 text-[16px]">
                <span>{formatTime(d.m, settings.lang)} · {d.delay ? t('delayed', { n: d.delay }) : t('onTime')}</span>
                <strong>{t('inMin', { n: d.m + d.delay - cur })}</strong>
              </li>
            ))}
          </ul>
        ) : (
          <p className="text-[15px] text-neutral-700">{isServiceDay(now) ? t('noMoreToday') : t('noService')}</p>
        )}
      </div>
    )
  }
  return (
    <Card className="mt-4">
      <h2 className="text-[19px] font-medium">{t('nextDepartures')}</h2>
      {block('SGW', SGW_DEPARTURES)}
      {block('LOY', LOY_DEPARTURES)}
      <p className="mt-2 text-sm text-neutral-600">{t('positionSimulated')} · {t('shuttleMeta')}</p>
    </Card>
  )
}

function DepartureTable() {
  const { t } = useApp()
  const [now, setNow] = useState(getNow)
  useEffect(() => {
    const id = window.setInterval(() => setNow(getNow()), 30_000)
    return () => window.clearInterval(id)
  }, [])
  const nextLoy = nextIndex(LOY_DEPARTURES, now)
  const nextSgw = nextIndex(SGW_DEPARTURES, now)
  const rows = Math.max(LOY_DEPARTURES.length, SGW_DEPARTURES.length)

  const cell = (v: string | undefined, isNext: boolean) => (
    <td className={`border border-neutral-200 py-2.5 text-center ${isNext ? 'font-bold text-brand-tab' : ''}`}>
      {v ?? ''}
      {isNext && <span className="ml-2 rounded bg-brand px-1.5 py-0.5 align-middle text-[10px] font-semibold text-white uppercase">{t('nextBadge')}</span>}
    </td>
  )

  return (
    <div className="-mx-4">
      <table className="w-full border-collapse font-[Arial,sans-serif] text-[15px] text-neutral-800">
        <thead>
          <tr>
            <th colSpan={2} className="bg-[#4a5862] py-2.5 font-bold text-white">{t('monThu')}</th>
          </tr>
          <tr className="bg-neutral-100">
            <th className="w-1/2 border border-neutral-200 py-2.5 font-semibold">{t('loyDepartures')}</th>
            <th className="w-1/2 border border-neutral-200 py-2.5 font-semibold">{t('sgwDepartures')}</th>
          </tr>
        </thead>
        <tbody>
          {Array.from({ length: rows }, (_, i) => (
            <tr key={i} className={i % 2 ? 'bg-neutral-100' : 'bg-white'}>
              {cell(LOY_DEPARTURES[i], i === nextLoy)}
              {cell(SGW_DEPARTURES[i], i === nextSgw)}
            </tr>
          ))}
        </tbody>
      </table>
      <p className="mt-2 px-4 text-sm text-neutral-500">{t('lastBus')}</p>
    </div>
  )
}
