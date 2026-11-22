import { Clock3, Timer } from 'lucide-react'
import { useState } from 'react'
import { getNow, minutesOfDay } from '../lib/time'
import { useApp } from '../state/context'
import { Overlay } from './Overlay'

type Mode = 'clock' | 'duration'

/** Material-style "Enter time" dialog from the prototype. The clock button switches between
 *  entering the class start time and entering the time left directly. */
export function TimePickerDialog({ onClose }: { onClose: () => void }) {
  const { t, setAvailability, availability } = useApp()
  const [mode, setMode] = useState<Mode>(availability.kind === 'duration' ? 'duration' : 'clock')
  const [hh, setHh] = useState(() => initial(mode, availability).hh)
  const [mm, setMm] = useState(() => initial(mode, availability).mm)
  const [error, setError] = useState<string | null>(null)

  const switchMode = () => {
    const next: Mode = mode === 'clock' ? 'duration' : 'clock'
    const v = initial(next, null)
    setMode(next)
    setHh(v.hh)
    setMm(v.mm)
    setError(null)
  }

  const submit = () => {
    const h = Number(hh || 0)
    const m = Number(mm || 0)
    if (mode === 'clock' && (h > 23 || h < 0)) return setError(t('errHour'))
    if (mode === 'duration' && (h > 9 || h < 0)) return setError(t('errHours'))
    if (m > 59 || m < 0) return setError(t('errMinute'))
    if (mode === 'clock') {
      const at = h * 60 + m
      if (at <= minutesOfDay(getNow())) return setError(t('errPast'))
      setAvailability({ kind: 'until', at })
    } else {
      if (h * 60 + m < 1) return setError(t('errZero'))
      setAvailability({ kind: 'duration', minutes: h * 60 + m })
    }
    onClose()
  }

  const digits = (v: string) => v.replace(/\D/g, '').slice(0, 2)
  const field =
    'h-[72px] w-full rounded-xl text-center text-5xl font-normal text-brand-tab outline-none border-2 border-transparent bg-neutral-100 focus:border-brand-tab focus:bg-white'

  return (
    <Overlay onClose={onClose}>
      <form
        role="dialog"
        aria-modal="true"
        aria-label={t('enterTime')}
        onSubmit={(e) => {
          e.preventDefault()
          submit()
        }}
        className="animate-pop-in absolute inset-x-6 top-1/2 -translate-y-1/2 rounded-[28px] border-2 border-brand-tab bg-white px-6 pt-5 pb-3 shadow-xl"
      >
        <p className="text-sm font-medium text-brand-tab">{t('enterTime')}</p>
        <p className="mt-0.5 text-xs text-neutral-500">{mode === 'clock' ? t('modeClock') : t('modeDuration')}</p>
        <div className="mt-4 flex items-start gap-3">
          <label className="flex-1">
            <input
              autoFocus
              inputMode="numeric"
              value={hh}
              onChange={(e) => (setHh(digits(e.target.value)), setError(null))}
              onFocus={(e) => e.target.select()}
              className={field}
              aria-label={mode === 'clock' ? t('hour') : t('hours')}
            />
            <span className="mt-1.5 block text-sm text-brand-tab">{mode === 'clock' ? t('hour') : t('hours')}</span>
          </label>
          <span className="pt-3 text-5xl text-brand-tab">:</span>
          <label className="flex-1">
            <input
              inputMode="numeric"
              value={mm}
              onChange={(e) => (setMm(digits(e.target.value)), setError(null))}
              onFocus={(e) => e.target.select()}
              className={field}
              aria-label={mode === 'clock' ? t('minute') : t('minutes')}
            />
            <span className="mt-1.5 block text-sm text-brand-tab">{mode === 'clock' ? t('minute') : t('minutes')}</span>
          </label>
        </div>
        <p className="mt-2 min-h-5 text-sm text-nofit" aria-live="polite">{error}</p>
        <div className="mt-2 flex items-center">
          <button
            type="button"
            onClick={switchMode}
            aria-label={t('switchMode')}
            className="rounded-full p-2 text-brand-tab active:bg-brand/10"
          >
            {mode === 'clock' ? <Clock3 size={22} fill="currentColor" stroke="white" /> : <Timer size={22} />}
          </button>
          <div className="ml-auto flex gap-1 text-[15px] font-medium text-brand-tab">
            <button type="button" onClick={onClose} className="rounded-full px-4 py-2 active:bg-brand/10">
              {t('cancel')}
            </button>
            <button type="submit" className="rounded-full px-4 py-2 active:bg-brand/10">
              {t('ok')}
            </button>
          </div>
        </div>
      </form>
    </Overlay>
  )
}

const pad = (n: number) => String(n).padStart(2, '0')

function initial(mode: Mode, a: ReturnType<typeof useApp>['availability'] | null) {
  if (mode === 'clock') {
    if (a?.kind === 'until') return { hh: pad(Math.floor(a.at / 60)), mm: pad(a.at % 60) }
    return { hh: pad((getNow().getHours() + 1) % 24), mm: '00' }
  }
  if (a?.kind === 'duration') return { hh: pad(Math.floor(a.minutes / 60)), mm: pad(a.minutes % 60) }
  return { hh: '01', mm: '00' }
}
