import { Check, CircleHelp, X } from 'lucide-react'
import type { FitStatus } from '../lib/estimate'
import { useApp } from '../state/context'

const STYLES: Record<FitStatus, string> = {
  fits: 'bg-fit-bg text-fit',
  maybe: 'bg-maybe-bg text-maybe',
  nofit: 'bg-nofit-bg text-nofit',
}

/** Verdict chip: icon + word + colour (readable in greyscale). */
export function FitBadge({ status }: { status: FitStatus | null }) {
  const { t } = useApp()
  if (!status) return null
  const Icon = status === 'fits' ? Check : status === 'maybe' ? CircleHelp : X
  return (
    <span key={status} className={`animate-verdict inline-flex shrink-0 items-center gap-1.5 rounded-md px-2.5 py-1 text-sm font-medium ${STYLES[status]}`}>
      <Icon size={15} strokeWidth={2.5} aria-hidden />
      {t(status)}
    </span>
  )
}
