import { Check, Flag, X } from 'lucide-react'
import type { ReactNode } from 'react'
import type { FitStatus } from '../lib/estimate'

const STYLES: Record<FitStatus, { box: string; bar: string; Icon: typeof Check }> = {
  fits: { box: 'bg-fit-banner text-fit-accent', bar: 'bg-fit-accent', Icon: Check },
  maybe: { box: 'bg-maybe-bg text-maybe', bar: 'bg-maybe', Icon: Flag },
  nofit: { box: 'bg-nofit-banner text-nofit-accent', bar: 'bg-nofit-accent', Icon: X },
}

export function StatusBanner({ status, title, children }: { status: FitStatus; title: string; children: ReactNode }) {
  const { box, bar, Icon } = STYLES[status]
  return (
    <div role="status" className={`relative mr-auto w-[88%] overflow-hidden rounded-2xl py-3 pr-5 pl-7 ${box}`}>
      <span className={`absolute inset-y-0 left-0 w-2.5 rounded-l-2xl ${bar}`} />
      <p className="flex items-center gap-3 text-[17px] font-semibold">
        <Icon size={22} strokeWidth={2.5} />
        {title}
      </p>
      <div className="mt-1">{children}</div>
    </div>
  )
}
