import { Bookmark } from 'lucide-react'
import { Link } from 'react-router-dom'
import type { Service } from '../data/types'
import { statusLine } from '../lib/serviceText'
import { useApp } from '../state/context'
import { FitBadge } from './FitBadge'

export function ServiceRow({ service }: { service: Service }) {
  const { evaluate, t, nm, settings, saved, now, changed } = useApp()
  const ev = evaluate(service)
  return (
    <li>
      <Link
        to={`/service/${service.id}`}
        className={`flex min-h-16 items-center gap-3 px-1 py-3 active:bg-neutral-50 ${changed[service.id] ? '-mx-4 bg-maybe-bg/60 px-5 shadow-[inset_4px_0_0_#a8681f]' : ''}`}
      >
        <div className="min-w-0 flex-1">
          <p className="flex items-center gap-1.5 text-[17px] font-semibold">
            <span>
              {nm(service)}
              {service.fictional && <span className="ml-1 text-sm font-normal text-neutral-600">{t('sampleName')}</span>}
            </span>
            {saved.includes(service.id) && (
              <Bookmark size={14} className="shrink-0 fill-brand text-brand" aria-label={t('saved')} />
            )}
          </p>
          <p className="mt-0.5 text-[15px] text-neutral-600">{statusLine(service, ev, now, t, settings.lang)}</p>
        </div>
        <FitBadge status={ev.status} />
      </Link>
    </li>
  )
}
