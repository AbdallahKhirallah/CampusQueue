import { BookmarkCheck, CircleArrowLeft, Info, TriangleAlert } from 'lucide-react'
import { useState } from 'react'
import { Link, useNavigate, useParams } from 'react-router-dom'
import { Card } from '../components/Card'
import { EstimatesSheet } from '../components/EstimatesSheet'
import { FitBadge } from '../components/FitBadge'
import { ReportWaitSheet } from '../components/ReportWaitSheet'
import { StatusBanner } from '../components/StatusBanner'
import { buildingById } from '../data/buildings'
import { SERVICES, serviceById } from '../data/services'
import { alternatives as findAlternatives, staleMessage } from '../lib/estimate'
import { campusName } from '../lib/serviceText'
import { hoursRows } from '../lib/time'
import { useApp } from '../state/context'

export function ServiceDetailPage() {
  const { id } = useParams()
  const navigate = useNavigate()
  const { t, settings, evaluate, estimateAge, from, fromFloor, to, saved, toggleSaved, showToast, availableMinutes } = useApp()
  const [sheet, setSheet] = useState<'report' | 'estimates' | null>(null)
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
  const stale = staleMessage(ago)
  const isSaved = saved.includes(service.id)
  const alts = ev.status === 'maybe' || ev.status === 'nofit' ? findAlternatives(SERVICES, service, evaluate) : []
  const mins = (n: number) => t('minsValue', { n })
  const range = (r: [number, number]) => (r[0] === r[1] ? mins(r[0]) : t('rangeValue', { a: r[0], b: r[1] }))
  const building = buildingById(service.building)
  const floorText = service.floor === 0 ? t('groundFloor') : t('floorN', { n: service.floor })
  const title = ev.status === 'fits' ? t('fitsSchedule') : ev.status === 'maybe' ? t('uncertain') : t('doesntFit')

  return (
    <div className="px-6 pt-[max(24px,env(safe-area-inset-top))] pb-10">
      <BackButton onClick={goBack} label={t('back')} />

      <h1 className="mt-5 text-[28px] leading-tight font-semibold tracking-tight">
        {service.name}
        {service.fictional && <span className="ml-2 text-base font-normal text-neutral-600">{t('sampleName')}</span>}
      </h1>
      <div className="mt-3 grid grid-cols-2 gap-x-4 text-[16px]">
        <p>{building?.name ?? service.location}, {floorText}</p>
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
          <p className="text-[16px] font-semibold">{ev.reason}</p>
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
        {/* 2. Try instead, directly under an Uncertain or Doesn't fit verdict */}
        {(ev.status === 'maybe' || ev.status === 'nofit') && (
          <Card>
            <h2 className="mb-1 text-[17px] font-semibold">{t('alternatives')}</h2>
            {alts.length ? (
              <ul>
                {alts.map(({ s, ev: aev }) => (
                  <li key={s.id}>
                    <Link to={`/service/${s.id}`} replace className="flex min-h-11 items-center justify-between gap-3 py-1.5 pl-2 text-[16px]">
                      <span>
                        {s.name}
                        <span className="block text-sm text-neutral-600">{t('worstCase', { n: aev.worst })}</span>
                      </span>
                      <FitBadge status={aev.status} />
                    </Link>
                  </li>
                ))}
              </ul>
            ) : (
              <p className="pl-2 text-[16px]">{t('noAlt', { n: availableMinutes ?? 0 })}</p>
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
                  label={`${t('walkFromTo', { a: `${from.name}${fromFloor ? `, ${t('floorN', { n: fromFloor })}` : ''}` })}${ev.floorPenalty ? ' (+1 min stairs)' : ''}`}
                  value={mins(ev.walkTo)}
                />
              )}
              <Row label={t('estimatedWait')} value={range(ev.wait)} />
              <Row label={service.category === 'food' ? t('orderPickup') : t('serviceTime')} value={range(ev.service)} />
              {to && <Row label={t('walkTo', { b: to.name })} value={mins(ev.walkBack)} />}
              <Row label={t('bestCase')} value={mins(ev.best)} />
              <Row label={t('worstCaseLabel')} value={mins(ev.worst)} />
              {availableMinutes !== null && <Row label={t('youHave')} value={mins(availableMinutes)} />}
            </dl>
          </Card>
        )}

        {/* 4. Estimate card */}
        <Card>
          <h2 className="text-[17px] font-semibold">{t('aiPrediction')}</h2>
          <dl className="mt-1 space-y-1 text-[16px]">
            <Row label={t('waitLabel')} value={range(ev.wait)} />
            <Row label={t('source')} value={service.estimate.source} />
            <Row label={t('lastUpdated')} value={t('minAgo', { n: ago })} />
          </dl>
          {stale && (
            <p role="alert" className="mt-2 flex gap-2 rounded-lg bg-maybe-bg px-3 py-2 text-[15px] font-semibold text-maybe">
              <TriangleAlert size={18} className="mt-0.5 shrink-0" aria-hidden />
              {stale}
            </p>
          )}
          <p className="mt-1 text-sm text-neutral-600">{t('sampleData')}</p>
          <button onClick={() => setSheet('estimates')} className="mt-1 min-h-11 text-[16px] text-brand-tab underline underline-offset-2">
            {t('howEstimates')}
          </button>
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
            onClick={() => {
              toggleSaved(service.id)
              showToast(isSaved ? t('visitRemoved') : t('visitSaved'))
            }}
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
      {sheet === 'estimates' && <EstimatesSheet onClose={() => setSheet(null)} />}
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

function Row({ label, value }: { label: string; value: string }) {
  return (
    <div className="flex items-baseline justify-between gap-3 pl-1">
      <dt>{label}</dt>
      <dd className="shrink-0 text-right font-semibold">{value}</dd>
    </div>
  )
}
