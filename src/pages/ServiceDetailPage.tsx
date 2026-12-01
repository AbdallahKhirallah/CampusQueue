import { Bookmark, BookmarkCheck, Check, CircleArrowLeft, Info, TriangleAlert, X } from 'lucide-react'
import { useState } from 'react'
import { Link, useNavigate, useParams } from 'react-router-dom'
import { Card } from '../components/Card'
import { Collapsible } from '../components/Collapsible'
import { FitBadge } from '../components/FitBadge'
import { ReportWaitSheet } from '../components/ReportWaitSheet'
import { StatusBanner } from '../components/StatusBanner'
import { buildingById } from '../data/buildings'
import { SERVICES, serviceById } from '../data/services'
import { alternatives as findAlternatives, formatTime, staleMessage, waitThreshold, worstSum } from '../lib/estimate'
import { campusName, sourceText } from '../lib/serviceText'
import { CLOCK_START, hoursRows, minutesOfDay } from '../lib/time'
import { useApp } from '../state/context'

export function ServiceDetailPage() {
  const { id } = useParams()
  const navigate = useNavigate()
  const { t, nm, settings, evaluate, estimateAge, from, fromFloor, to, saved, toggleSaved, showToast, availableMinutes, now } = useApp()
  const [sheet, setSheet] = useState<'report' | null>(null)
  const service = serviceById(id)

  const goBack = () => ((window.history.state?.idx ?? 0) > 0 ? navigate(-1) : navigate('/'))

  if (!service) {
    return (
      <div className="p-6">
        <BackButton onClick={goBack} label={t('back')} />
        <p className="mt-6 text-lg">{t('serviceNotFound')}</p>
      </div>
    )
  }

  const ev = evaluate(service)
  const ago = estimateAge(service.id)
  const elapsed = Math.max(0, Math.floor((now.getTime() - CLOCK_START.getTime()) / 60_000))
  const stale = staleMessage(ago, settings.lang)
  const isSaved = saved.includes(service.id)
  const alts = ev.status === 'maybe' || ev.status === 'nofit' ? findAlternatives(SERVICES, service, evaluate) : []
  const fitAlts = alts.filter((a) => a.ev.status === 'fits')
  const mightAlts = alts.filter((a) => a.ev.status === 'maybe')
  const altList = (items: typeof alts) => (
    <ul>
      {items.map(({ s, ev: aev }) => (
        <li key={s.id}>
          <Link to={`/service/${s.id}`} replace className="flex min-h-11 items-center justify-between gap-3 py-1.5 pl-2 text-[16px]">
            <span>
              {nm(s)}
              <span className="block text-sm text-neutral-600">{t('worstCase', { n: aev.worst })}</span>
            </span>
            <FitBadge status={aev.status} />
          </Link>
        </li>
      ))}
    </ul>
  )
  const mins = (n: number) => t('minsValue', { n })
  const range = (r: [number, number]) => (r[0] === r[1] ? mins(r[0]) : t('rangeValue', { a: r[0], b: r[1] }))
  const building = buildingById(service.building)
  const floorText = service.floor === 0 ? t('groundFloor') : t('floorN', { n: service.floor })
  const title = ev.status === 'fits' ? t('fitsSchedule') : ev.status === 'maybe' ? t('uncertain') : t('doesntFit')
  // R1-01: verdict meaning and case definitions in plain words, with the trip's end point.
  const dest = to ? nm(to) : t('yourClass')
  const meaning = ev.status === 'fits' ? t('meaningFits', { b: dest }) : ev.status === 'maybe' ? t('meaningMaybe', { b: dest }) : t('meaningNofit', { b: dest })
  const num = (x: number) => (Number.isInteger(x) ? String(x) : x.toLocaleString(settings.lang === 'fr' ? 'fr-CA' : 'en-CA'))
  const sum = (wait: number, svc: number) => [ev.walkTo, wait, svc, ev.walkBack].map(num).join(' + ')
  const colon = settings.lang === 'fr' ? ' :' : ':'
  const fractional = [ev.walkTo, ev.walkBack].some((x) => !Number.isInteger(x))
  // R3-03: one save action, used by the bookmark at the top and the button at the bottom (always in sync).
  const toggleSave = () => {
    toggleSaved(service.id)
    showToast(isSaved ? t('visitRemoved') : t('visitSaved'))
  }

  return (
    <div className="px-6 pt-[max(24px,env(safe-area-inset-top))] pb-10">
      <BackButton onClick={goBack} label={t('back')} />

      {/* R3-03: Save next to the service name, reachable without scrolling. */}
      <div className="mt-5 flex items-start gap-2">
        <h1 className="min-w-0 flex-1 text-[28px] leading-tight font-semibold tracking-tight">
          {nm(service)}
          {service.fictional && <span className="ml-2 text-base font-normal text-neutral-600">{t('sampleName')}</span>}
        </h1>
        <button
          onClick={toggleSave}
          aria-label={t('saveVisit')}
          aria-pressed={isSaved}
          className={`flex min-h-11 shrink-0 items-center gap-1.5 rounded-full border border-brand px-3 text-[15px] font-semibold ${isSaved ? 'bg-brand text-white' : 'text-brand-tab active:bg-brand/10'}`}
        >
          {isSaved ? <BookmarkCheck size={20} aria-hidden /> : <Bookmark size={20} aria-hidden />}
          <span aria-hidden>{isSaved ? t('savedShort') : t('saveShort')}</span>
        </button>
      </div>
      <div className="mt-3 grid grid-cols-2 gap-x-4 text-[16px]">
        <p>{building ? nm(building) : service.location}, {floorText}</p>
        <p>{service.campus === 'SGW' ? t('campusNameSGW') : t('campusNameLOY')}</p>
      </div>
      <dl className="mt-3 grid grid-cols-2 gap-x-4 px-4 text-[16px] leading-snug">
        {hoursRows(service, settings.lang, t('closed')).map((r) => (
          <div key={r.days} className="contents">
            <dt>{r.days}</dt>
            <dd>{r.hours}</dd>
          </div>
        ))}
      </dl>
      <hr className="mx-1 mt-4 mb-5 border-neutral-300" />

      {/* 1. Verdict and reason */}
      {ev.status ? (
        <StatusBanner status={ev.status} title={title}>
          {ev.closed ? (
            <p className="text-[16px] font-semibold">{ev.reason}</p>
          ) : ev.status === 'maybe' ? (
            /* R3-01: Uncertain says what it means: the wait threshold and both outcomes, from the same numbers. */
            <>
              <p className="text-[16px] font-semibold">
                {(waitThreshold(ev) ?? 0) >= ev.wait[0] ? t('thresholdLine', { x: waitThreshold(ev) ?? 0, r: range(ev.wait) }) : t('thresholdTight', { r: range(ev.wait) })}
              </p>
              <ul className="mt-1.5 space-y-1 text-[15px] leading-snug">
                <li className="flex gap-2">
                  <Check size={18} strokeWidth={2.5} className="mt-0.5 shrink-0" aria-hidden />
                  <span>{t('outcomeShort', { w: ev.wait[0], n: ev.best })}</span>
                </li>
                <li className="flex gap-2">
                  <X size={18} strokeWidth={2.5} className="mt-0.5 shrink-0" aria-hidden />
                  <span>{t('outcomeLong', { w: ev.wait[1], n: ev.worst })}</span>
                </li>
              </ul>
              <p className="mt-1.5 text-[15px] leading-snug">
                {t('defWorst', { n: ev.worst, b: dest })} {availableMinutes !== null && t('youHaveN', { n: availableMinutes })}
              </p>
            </>
          ) : (
            <>
              <p className="text-[16px] font-semibold">{meaning}</p>
              <p className="mt-1.5 text-[15px] leading-snug">
                {ev.status === 'nofit' ? t('defBest', { n: ev.best }) : t('defWorst', { n: ev.worst, b: dest })}{' '}
                {availableMinutes !== null && t('youHaveN', { n: availableMinutes })}
              </p>
            </>
          )}
        </StatusBanner>
      ) : (
        <div role="status" className="rounded-2xl bg-card px-5 py-3 text-[16px]">
          {ev.otherCampus ? (
            <p>{t('needsShuttle', { c: campusName(service.campus) })} · <Link to="/shuttle" className="font-semibold text-brand-tab underline">{t('shuttle')}</Link></p>
          ) : ev.noRoute ? (
            <p><strong>{t('noRouteTitle')}</strong>: {from ? t('noRoute') : t('enterWhere')}</p>
          ) : (
            <p>{t('noTime')} <Link to="/" className="font-semibold text-brand-tab underline">{t('setOnHome')}</Link></p>
          )}
        </div>
      )}

      <div className="mt-5 space-y-5">
        {/* 2. Try instead (R2-01): only better verdicts. Uncertain → Fits only; Doesn't fit → Fits, then "Might fit". */}
        {(ev.status === 'maybe' || ev.status === 'nofit') && (
          <Card>
            <h2 className="mb-1 text-[17px] font-semibold">{t('alternatives')}</h2>
            {fitAlts.length ? altList(fitAlts) : <p className="pl-2 text-[16px]">{t('noAlt', { n: availableMinutes ?? 0 })}</p>}
            {mightAlts.length > 0 && (
              <>
                <h3 className="mt-3 pl-2 text-[16px] font-semibold">{t('mightFit')}</h3>
                <p className="pl-2 text-sm text-neutral-600">{t('mightFitHint')}</p>
                {altList(mightAlts)}
              </>
            )}
          </Card>
        )}

        {/* 3. Breakdown */}
        {!ev.otherCampus && !ev.noRoute && (
          <Card>
            <h2 className="mb-2 text-[17px] font-semibold">{t('timeBreakdown')}</h2>
            <dl className="space-y-3.5 text-[16px]">
              {from && (
                <Row
                  label={`${t('walkFromTo', { a: `${nm(from)}${fromFloor ? `, ${t('floorN', { n: fromFloor })}` : ''}` })}${ev.floorPenalty ? ` ${t('stairsExtra')}` : ''}`}
                  value={mins(ev.walkTo)}
                />
              )}
              <Row label={t('estimatedWait')} value={range(ev.wait)} />
              <Row label={service.category === 'food' ? t('orderPickup') : t('serviceTime')} value={range(ev.service)} />
              {to && <Row label={t('walkTo', { b: nm(to) })} value={mins(ev.walkBack)} />}
              <Row label={t('bestCase')} sub={t('withShortestWait')} value={mins(ev.best)} />
              <Row label={t('worstCaseLabel')} sub={t('withLongestWait')} value={mins(ev.worst)} />
              {availableMinutes !== null && <Row label={t('youHave')} value={mins(availableMinutes)} />}
            </dl>
            {/* R3-02: the worst case as one explicit sum, with the longest wait highlighted as one part of it. */}
            {(() => {
              const w = worstSum(ev)
              return (
                <div className="mt-3 rounded-lg bg-white px-3 py-2 text-[16px] leading-relaxed">
                  <p>
                    <strong>{t('sumWorst')}</strong> {t('partWalk', { n: num(w.parts.walk) })} +{' '}
                    <mark className="rounded bg-maybe-bg px-1 font-semibold text-maybe">{t('partWait', { n: num(w.parts.wait) })}</mark> +{' '}
                    {t('partService', { n: num(w.parts.service) })}
                    {to && <> + {t('partWalkBack', { n: num(w.parts.walkBack) })}</>} ={' '}
                    <strong>{w.exact === w.total ? mins(w.total) : t('sumRounded', { x: num(w.exact), n: w.total })}</strong>
                  </p>
                  <p className="text-sm text-neutral-600">{t('sumNote')}</p>
                </div>
              )
            })()}
          </Card>
        )}

        {/* 4. Estimate source and age stay visible (R3-03); the details are collapsed, closed by default. */}
        <Card>
          <h2 className="text-[17px] font-semibold">{t('estimateTitle')}</h2>
          <dl className="mt-1 space-y-1 text-[16px]">
            <Row label={t('source')} value={sourceText(service, t)} stack />
            <Row label={t('lastUpdated')} value={t('minAgo', { n: ago })} />
          </dl>
          {stale && (
            <p role="alert" className="mt-2 flex gap-2 rounded-lg bg-maybe-bg px-3 py-2 text-[15px] font-semibold text-maybe">
              <TriangleAlert size={18} className="mt-0.5 shrink-0" aria-hidden />
              {stale}
            </p>
          )}
          <p className="mt-2 text-[15px] font-semibold text-neutral-700">{t('calcSimulated')}</p>
          <div className="mt-2 divide-y divide-neutral-300 border-t border-neutral-300">
            {/* R1-02: how this is calculated, with this trip's numbers */}
            <Collapsible title={t('calcTitle')} size="sm">
              {!ev.otherCampus && !ev.noRoute && (
                <div className="space-y-1 text-[16px]">
                  <p className="text-[15px] text-neutral-700">{t('calcFormula', { b: dest })}</p>
                  <p>{t('bestCase')}{colon} {sum(ev.wait[0], ev.service[0])} = <strong>{mins(ev.best)}</strong></p>
                  <p>{t('worstCaseLabel')}{colon} {sum(ev.wait[1], ev.service[1])} = <strong>{mins(ev.worst)}</strong></p>
                  {(ev.floorPenalty > 0 || fractional) && (
                    <p className="text-sm text-neutral-600">
                      {ev.floorPenalty > 0 && `${t('calcStairs', { n: fromFloor })}. `}
                      {fractional && t('calcRounded')}
                    </p>
                  )}
                </div>
              )}
              <div className="mt-2 space-y-1.5 text-[15px] leading-snug text-neutral-700">
                <p>{service.estimate.source === 'Posted by staff' ? t('waitFromStaff', { r: range(ev.wait) }) : t('waitFromAI', { r: range(ev.wait) })}</p>
                <p>{t('calcUpdated', { n: ago })}</p>
              </div>
            </Collapsible>
            {/* R2-02: day-to-day variation in plain words */}
            <Collapsible title={t('varyTitle')} size="sm">
              <p className="flex gap-2 rounded-lg bg-white px-3 py-2 text-[15px] leading-snug text-neutral-800">
                <Info size={18} className="mt-0.5 shrink-0 text-brand-tab" aria-hidden />
                <span>{t('varyNote', { r: range(ev.wait) })}</span>
              </p>
            </Collapsible>
            {/* R2-02: most recent student wait reports, labelled as sample data */}
            <Collapsible title={t('reportsTitle')} size="sm">
              <ul className="space-y-1 text-[15px]">
                {service.sampleReports.map((r) => {
                  const n = r.minutesAgo + elapsed
                  return (
                    <li key={r.minutesAgo} className="flex justify-between gap-3 pl-1">
                      <span>{t('reportWhen', { t: formatTime(minutesOfDay(now) - n, settings.lang), n })}</span>
                      <span className="shrink-0 font-semibold">{t('reportWaited', { w: r.wait })}</span>
                    </li>
                  )
                })}
              </ul>
            </Collapsible>
          </div>
        </Card>

        {/* 5. Always: final decision note */}
        <p className="flex gap-2 px-1 text-[15px] text-neutral-700">
          <Info size={18} className="mt-0.5 shrink-0" aria-hidden />
          {t('finalDecision')}
        </p>
        {service.category === 'food' && (
          <p className="px-1 text-[15px] text-neutral-700">
            <strong>{t('eatingNote')}</strong> {t('eatingNote2')}
          </p>
        )}

        {/* 6. Actions */}
        <div className="space-y-4 px-5 pt-2">
          <button
            onClick={() => setSheet('report')}
            className="min-h-12 w-full rounded-lg border border-brand py-3 text-[17px] font-semibold text-brand-tab active:bg-brand/10"
          >
            {t('reportWait')}
          </button>
          <button
            onClick={toggleSave}
            aria-pressed={isSaved}
            className={`flex min-h-12 w-full items-center justify-center gap-2 rounded-lg border border-brand py-3 text-[17px] font-semibold ${
              isSaved ? 'bg-brand text-white' : 'text-brand-tab active:bg-brand/10'
            }`}
          >
            {isSaved && <BookmarkCheck size={20} aria-hidden />}
            {isSaved ? t('visitSavedBtn') : t('saveVisit')}
          </button>
        </div>
      </div>

      {sheet === 'report' && <ReportWaitSheet service={service} onClose={() => setSheet(null)} />}
    </div>
  )
}

function BackButton({ onClick, label }: { onClick: () => void; label: string }) {
  return (
    <button onClick={onClick} aria-label={label} className="-ml-1 flex h-11 w-11 items-center justify-center rounded-full active:bg-neutral-100">
      <CircleArrowLeft size={36} strokeWidth={2.4} aria-hidden />
    </button>
  )
}

function Row({ label, value, sub, stack }: { label: string; value: string; sub?: string; stack?: boolean }) {
  if (stack) {
    return (
      <div className="pl-1">
        <dt>{label}</dt>
        <dd className="font-semibold">{value}</dd>
      </div>
    )
  }
  return (
    <div className="flex items-baseline justify-between gap-3 pl-1">
      <dt>
        {label}
        {sub && <span className="block text-sm text-neutral-600">{sub}</span>}
      </dt>
      <dd className="shrink-0 text-right font-semibold">{value}</dd>
    </div>
  )
}
