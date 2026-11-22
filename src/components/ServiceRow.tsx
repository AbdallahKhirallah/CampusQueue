import { Bookmark } from 'lucide-react'
import { Link } from 'react-router-dom'
import type { Service } from '../data/types'
import { statusLine } from '../lib/serviceText'
import { useApp } from '../state/context'
import { FitBadge } from './FitBadge'

export function ServiceRow({ service }: { service: Service }) {
  const { evaluate, t, settings, saved } = useApp()
  const ev = evaluate(service)
  return (
    <li>
      <Link
        to={`/service/${service.id}`}
        className="flex items-center gap-3 px-1 py-3.5 active:bg-neutral-50"
      >
        <div className="min-w-0 flex-1">
          <p className="flex items-center gap-1.5 text-[17px] font-semibold">
            <span className="truncate">{service.name}</span>
            {saved.includes(service.id) && (
              <Bookmark size={14} className="shrink-0 fill-brand text-brand" aria-label={t('saved')} />
            )}
          </p>
          <p className="mt-0.5 text-[15px] text-neutral-400">{statusLine(ev, t, settings.lang)}</p>
        </div>
        <FitBadge status={ev.status} />
      </Link>
    </li>
  )
}
