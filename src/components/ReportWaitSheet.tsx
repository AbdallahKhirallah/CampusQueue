import { useState } from 'react'
import type { Service } from '../data/types'
import { useApp } from '../state/context'
import { BottomSheet } from './Overlay'

const RANGES = ['0–5', '5–10', '10–20', '20–40', '40+']

/** Report the actual wait (M18 / M19). Simulated: nothing leaves the browser. */
export function ReportWaitSheet({ service, onClose }: { service: Service; onClose: () => void }) {
  const { t, nm, showToast, demo, setDemo } = useApp()
  const [choice, setChoice] = useState<string | null>(null)
  const [sending, setSending] = useState(false)
  const [failed, setFailed] = useState(false)

  const submit = () => {
    if (!choice) return
    setSending(true)
    setFailed(false)
    window.setTimeout(() => {
      setSending(false)
      if (demo.forceReportFail) {
        setDemo({ forceReportFail: false })
        return setFailed(true)
      }
      showToast(t('reportThanks'))
      onClose()
    }, 600)
  }

  return (
    <BottomSheet onClose={onClose} label={t('reportTitle')}>
      <h2 className="text-2xl font-semibold">{t('reportTitle')}</h2>
      <fieldset className="mt-2">
        <legend className="text-[15px] text-neutral-700">{t('reportHint', { s: nm(service) })}</legend>
        <div className="mt-4 flex flex-wrap gap-2">
          {RANGES.map((r) => (
            <button
              key={r}
              type="button"
              aria-pressed={choice === r}
              onClick={() => setChoice(r)}
              className={`min-h-11 min-w-16 rounded-md px-3 text-[15px] ${choice === r ? 'bg-brand text-white' : 'bg-chip'}`}
            >
              {r} min
            </button>
          ))}
        </div>
      </fieldset>
      {failed && (
        <p role="alert" className="mt-4 text-[15px] font-semibold text-nofit">⚠ {t('reportFailed')}</p>
      )}
      <p className="mt-4 text-sm text-neutral-600">{t('reportStored')}</p>
      <button
        onClick={submit}
        disabled={sending || !choice}
        className="mt-4 min-h-12 w-full rounded-lg bg-brand py-3 font-medium text-white active:bg-brand-dark disabled:opacity-60"
      >
        {sending ? t('sending') : failed ? t('tryAgain') : t('submit')}
      </button>
    </BottomSheet>
  )
}
