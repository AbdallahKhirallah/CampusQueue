import { Check, CircleHelp, X } from 'lucide-react'
import type { FitStatus } from '../lib/estimate'
import { useApp } from '../state/context'

const STYLES: Record<FitStatus, string> = {
  fits: 'bg-fit-bg text-fit',
  maybe: 'bg-maybe-bg text-maybe',
  nofit: 'bg-nofit-bg text-nofit',
}

export function FitBadge({ status }: { status: FitStatus }) {
  const { t } = useApp()
  const Icon = status === 'fits' ? Check : status === 'maybe' ? CircleHelp : X
  return (
    <span className={`inline-flex shrink-0 items-center gap-1.5 rounded-md px-2.5 py-1 text-sm ${STYLES[status]}`}>
      <Icon size={15} strokeWidth={2.5} />
      {t(status)}
    </span>
  )
}
