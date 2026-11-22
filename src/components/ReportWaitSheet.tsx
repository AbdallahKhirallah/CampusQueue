import { Minus, Plus } from 'lucide-react'
import { useState } from 'react'
import type { Service } from '../data/types'
import { useApp } from '../state/context'
import { BottomSheet } from './Overlay'

const QUICK = [0, 5, 10, 15, 30, 45]

export function ReportWaitSheet({ service, onClose }: { service: Service; onClose: () => void }) {
  const { t, reportWait, showToast, predictions } = useApp()
  const [minutes, setMinutes] = useState(() => Math.round((predictions[service.id].wait[0] + predictions[service.id].wait[1]) / 2))
  const [sending, setSending] = useState(false)

  const submit = () => {
    setSending(true)
    window.setTimeout(() => {
      reportWait(service.id, minutes)
      showToast(t('reportThanks'))
      onClose()
    }, 700)
  }

  return (
    <BottomSheet onClose={onClose} label={t('reportTitle')}>
      <h2 className="text-2xl font-semibold">{t('reportTitle')}</h2>
      <p className="mt-1 text-[15px] text-neutral-500">{t('reportHint', { s: service.name })}</p>

      <div className="my-6 flex items-center justify-center gap-6">
        <button
          aria-label="-1"
          onClick={() => setMinutes((m) => Math.max(0, m - 1))}
          className="flex h-12 w-12 items-center justify-center rounded-full border border-brand text-brand active:bg-brand/10"
        >
          <Minus />
        </button>
        <p className="w-28 text-center text-5xl font-semibold text-brand-tab tabular-nums" aria-live="polite">
          {minutes}
          <span className="ml-1 text-lg font-medium">min</span>
        </p>
        <button
          aria-label="+1"
          onClick={() => setMinutes((m) => Math.min(120, m + 1))}
          className="flex h-12 w-12 items-center justify-center rounded-full border border-brand text-brand active:bg-brand/10"
        >
          <Plus />
        </button>
      </div>

      <div className="flex flex-wrap justify-center gap-2">
        {QUICK.map((q) => (
          <button
            key={q}
            onClick={() => setMinutes(q)}
            className={`rounded-md px-3 py-1.5 text-sm ${minutes === q ? 'bg-brand text-white' : 'bg-chip'}`}
          >
            {t('min', { n: q })}
          </button>
        ))}
      </div>

      <button
        onClick={submit}
        disabled={sending}
        className="mt-6 w-full rounded-lg bg-brand py-3 font-medium text-white active:bg-brand-dark disabled:opacity-60"
      >
        {sending ? '…' : t('submit')}
      </button>
    </BottomSheet>
  )
}
