import { BookmarkCheck, CircleArrowLeft } from 'lucide-react'
import { useState } from 'react'
import { Link, useNavigate, useParams } from 'react-router-dom'
import { Card } from '../components/Card'
import { EstimatesSheet } from '../components/EstimatesSheet'
import { FitBadge } from '../components/FitBadge'
import { ReportWaitSheet } from '../components/ReportWaitSheet'
import { StatusBanner } from '../components/StatusBanner'
import { SERVICES, serviceById } from '../data/services'
import { formatClock, hoursRows } from '../lib/time'
import { opensText } from '../lib/serviceText'
import { useApp } from '../state/context'

export function ServiceDetailPage() {
  const { id } = useParams()
  const navigate = useNavigate()
  const app = useApp()
  const { t, settings, evaluate, predictions, now, from, to, saved, toggleSaved, showToast } = app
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
  const pred = predictions[service.id]
  const ago = Math.max(0, Math.round((now.getTime() - pred.updatedAt) / 60_000))
  const isSaved = saved.includes(service.id)
  const alternatives = SERVICES.filter(
    (s) => s.id !== service.id && s.campus === service.campus && s.category === service.category,
  )
    .map((s) => ({ s, ev: evaluate(s) }))
    .filter((a) => a.ev.status === 'fits')
  const shortName = service.shortName ?? service.name
  const mins = (n: number) => t('minsValue', { n })

  const banner =
    ev.status === 'fits' ? (
      <StatusBanner status="fits" title={t('fitsSchedule')}>
        <p className="text-[17px] font-semibold">{t('worstCaseTakes', { n: ev.worst })}</p>
      </StatusBanner>
    ) : ev.status === 'maybe' ? (
      <StatusBanner status="maybe" title={t('uncertain')}>
        <p className="text-[17px] font-semibold">{alternatives.length ? t('recommending') : t('uncertainNoAlt')}</p>
      </StatusBanner>
    ) : (
      <StatusBanner status="nofit" title={t('doesntFit')}>
        <p className="text-sm italic">
          {ev.reason === 'closed'
            ? t('reasonClosed', { when: opensText(ev, t, settings.lang) })
            : ev.reason === 'closing' && ev.open.open
              ? t('reasonClosing', { t: formatClock(ev.open.closesAt, settings.lang) })
              : t('reasonTooLong')}
        </p>
      </StatusBanner>
    )

  return (
    <div className="px-6 pt-[max(24px,env(safe-area-inset-top))] pb-10">
      <BackButton onClick={goBack} label={t('back')} />

      <h1 className="mt-5 text-[28px] leading-tight font-semibold tracking-tight">{service.name}</h1>
      <div className="mt-3 grid grid-cols-2 gap-x-4 text-[16px]">
        <p>{service.location}</p>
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

      {banner}

      <div className="mt-5 space-y-5">
        {ev.status !== 'nofit' && (
          <Card>
            <h2 className="mb-2 text-[17px] font-semibold">{t('timeBreakdown')}</h2>
            <dl className="space-y-3.5 text-[16px]">
              {from && <Row label={t('walkFromTo', { a: from.name, b: shortName })} value={mins(ev.walkTo)} />}
              <Row label={t('estimatedWait')} value={t('rangeValue', { a: ev.wait[0], b: ev.wait[1] })} />
              <Row label={t('serviceTime')} value={mins(ev.serviceTime)} />
              {to && <Row label={t('walkTo', { b: to.name })} value={mins(ev.walkBack)} />}
              <Row label={t('bestCase')} value={mins(ev.best)} />
              <Row label={t('worstCaseLabel')} value={mins(ev.worst)} />
            </dl>
          </Card>
        )}

        <Card>
          <h2 className="text-[17px] font-semibold">{t('aiPrediction')}</h2>
          <p className="text-[16px]">
            {t('waitRange', { a: pred.wait[0], b: pred.wait[1] })}{' '}
            <span className="font-semibold">· {ago === 0 ? t('updatedNow') : t('updatedAgo', { n: ago })}</span>
          </p>
          <p className="text-sm text-neutral-600">{pred.source === 'report' ? t('byReports') : t('byLocation')}</p>
          <button onClick={() => setSheet('estimates')} className="mt-1 text-[16px] text-brand-tab underline underline-offset-2">
            {t('howEstimates')}
          </button>
        </Card>

        {ev.status !== 'fits' && alternatives.length > 0 && (
          <Card>
            <h2 className="mb-1 text-[17px] font-semibold">{t('alternatives')}</h2>
            <ul>
              {alternatives.map(({ s, ev: aev }) => (
                <li key={s.id}>
                  <Link to={`/service/${s.id}`} replace className="flex items-center justify-between py-1.5 pl-2 text-[16px]">
                    {s.name}
                    <FitBadge status={aev.status} />
                  </Link>
                </li>
              ))}
            </ul>
          </Card>
        )}

        <div className="space-y-4 px-5 pt-4">
          <button
            onClick={() => setSheet('report')}
            className="w-full rounded-lg border border-brand py-3 text-[17px] font-semibold text-brand-tab active:bg-brand/10"
          >
            {t('reportWait')}
          </button>
          <button
            onClick={() => {
              toggleSaved(service.id)
              showToast(isSaved ? t('visitRemoved') : t('visitSaved'))
            }}
            aria-pressed={isSaved}
            className={`flex w-full items-center justify-center gap-2 rounded-lg border border-brand py-3 text-[17px] font-semibold ${
              isSaved ? 'bg-brand text-white' : 'text-brand-tab active:bg-brand/10'
            }`}
          >
            {isSaved && <BookmarkCheck size={20} />}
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
    <button onClick={onClick} aria-label={label} className="-ml-1 rounded-full p-0.5 active:bg-neutral-100">
      <CircleArrowLeft size={36} strokeWidth={2.4} />
    </button>
  )
}

function Row({ label, value }: { label: string; value: string }) {
  return (
    <div className="flex items-baseline justify-between gap-3 pl-1">
      <dt>{label}</dt>
      <dd className="shrink-0 font-semibold">{value}</dd>
    </div>
  )
}
