import { useState } from 'react'
import { buildingsFor } from '../data/buildings'
import { validateMinutes, validateNextClass } from '../lib/estimate'
import { getNow, minutesOfDay } from '../lib/time'
import { useApp } from '../state/context'
import { Overlay } from './Overlay'

type Mode = 'minutes' | 'clock'

/**
 * "Enter time" dialog from the prototype.
 * minutes: "Other" free time, 1–240 (messages M3–M7).
 * clock: next class start time + building (M8, M9); available = class start − now.
 */
export function TimePickerDialog({ mode, onClose }: { mode: Mode; onClose: () => void }) {
  const { t, setAvailability, availability, campus, to, setRoute } = useApp()
  const [minutes, setMinutes] = useState(availability.kind === 'duration' ? String(availability.minutes) : '')
  const [hh, setHh] = useState(() => (availability.kind === 'until' ? pad(Math.floor(availability.at / 60)) : ''))
  const [mm, setMm] = useState(() => (availability.kind === 'until' ? pad(availability.at % 60) : ''))
  const [building, setBuilding] = useState(to?.id ?? '')
  const [errors, setErrors] = useState<{ minutes?: string; time?: string; building?: string }>({})

  const submit = () => {
    if (mode === 'minutes') {
      const r = validateMinutes(minutes)
      if ('error' in r) {
        setErrors({ minutes: r.error })
        document.getElementById('tp-minutes')?.focus()
        return
      }
      setAvailability({ kind: 'duration', minutes: r.value, setAt: Math.floor(minutesOfDay(getNow())) }, r.value)
      return onClose()
    }
    const h = Number(hh), m = Number(mm)
    const valid = /^\d{1,2}$/.test(hh) && /^\d{1,2}$/.test(mm) && h <= 23 && m <= 59
    const start = valid ? h * 60 + m : null
    const now = minutesOfDay(getNow())
    const errs = validateNextClass(start, building || null, now)
    if (errs.time || errs.building) {
      setErrors(errs)
      document.getElementById(errs.time ? 'tp-hh' : 'tp-building')?.focus()
      return
    }
    setRoute('to', building)
    setAvailability({ kind: 'until', at: start! }, start! - Math.floor(now))
    onClose()
  }

  const digits = (v: string) => v.replace(/[^\d]/g, '').slice(0, 2)
  const field =
    'h-[72px] w-full rounded-xl text-center text-5xl font-normal text-brand-tab outline-none border-2 bg-neutral-100 focus:border-brand-tab focus:bg-white'
  const errCls = 'mt-1.5 text-sm font-semibold text-nofit'

  return (
    <Overlay onClose={onClose}>
      <form
        role="dialog"
        aria-modal="true"
        aria-labelledby="tp-title"
        noValidate
        onSubmit={(e) => {
          e.preventDefault()
          submit()
        }}
        className="animate-pop-in absolute inset-x-6 top-1/2 max-h-[90%] -translate-y-1/2 overflow-y-auto rounded-[28px] border-2 border-brand-tab bg-white px-6 pt-5 pb-3 shadow-xl"
      >
        <p id="tp-title" className="text-sm font-medium text-brand-tab">{t('enterTime')}</p>

        {mode === 'minutes' ? (
          <>
            <label htmlFor="tp-minutes" className="mt-1 block text-[15px] text-neutral-700">{t('modeDuration')}</label>
            <input
              id="tp-minutes"
              autoFocus
              inputMode="numeric"
              autoComplete="off"
              value={minutes}
              onChange={(e) => (setMinutes(e.target.value), setErrors({}))}
              aria-invalid={!!errors.minutes}
              aria-describedby={errors.minutes ? 'tp-minutes-err' : undefined}
              className={`${field} mt-3 ${errors.minutes ? 'border-nofit' : 'border-transparent'}`}
            />
            {errors.minutes && <p id="tp-minutes-err" className={errCls}>⚠ {errors.minutes}</p>}
          </>
        ) : (
          <>
            <p className="mt-0.5 text-[15px] text-neutral-700">{t('modeClock')}</p>
            <div className="mt-3 flex items-start gap-3">
              <label className="flex-1">
                <input
                  id="tp-hh"
                  autoFocus
                  inputMode="numeric"
                  value={hh}
                  onChange={(e) => (setHh(digits(e.target.value)), setErrors({}))}
                  onFocus={(e) => e.target.select()}
                  aria-invalid={!!errors.time}
                  aria-describedby={errors.time ? 'tp-time-err' : undefined}
                  className={`${field} ${errors.time ? 'border-nofit' : 'border-transparent'}`}
                  aria-label={t('hour')}
                />
                <span className="mt-1.5 block text-sm text-brand-tab">{t('hour')}</span>
              </label>
              <span className="pt-3 text-5xl text-brand-tab" aria-hidden>:</span>
              <label className="flex-1">
                <input
                  inputMode="numeric"
                  value={mm}
                  onChange={(e) => (setMm(digits(e.target.value)), setErrors({}))}
                  onFocus={(e) => e.target.select()}
                  aria-invalid={!!errors.time}
                  aria-describedby={errors.time ? 'tp-time-err' : undefined}
                  className={`${field} ${errors.time ? 'border-nofit' : 'border-transparent'}`}
                  aria-label={t('minute')}
                />
                <span className="mt-1.5 block text-sm text-brand-tab">{t('minute')}</span>
              </label>
            </div>
            {errors.time && <p id="tp-time-err" className={errCls}>⚠ {errors.time}</p>}
            <label htmlFor="tp-building" className="mt-3 block text-sm font-medium text-neutral-800">{t('classBuilding')}</label>
            <select
              id="tp-building"
              value={building}
              onChange={(e) => (setBuilding(e.target.value), setErrors({}))}
              aria-invalid={!!errors.building}
              aria-describedby={errors.building ? 'tp-b-err' : undefined}
              className={`mt-1 min-h-12 w-full rounded-xl border-2 bg-white px-3 text-[16px] ${errors.building ? 'border-nofit' : 'border-neutral-300'}`}
            >
              <option value="">{t('chooseBuilding')}</option>
              {buildingsFor(campus).map((b) => (
                <option key={b.id} value={b.id}>{b.name} ({b.code})</option>
              ))}
            </select>
            {errors.building && <p id="tp-b-err" className={errCls}>⚠ {errors.building}</p>}
          </>
        )}

        <div className="mt-4 flex justify-end gap-1 text-[15px] font-medium text-brand-tab">
          <button type="button" onClick={onClose} className="min-h-11 rounded-full px-4 active:bg-brand/10">
            {t('cancel')}
          </button>
          <button type="submit" className="min-h-11 rounded-full px-4 active:bg-brand/10">
            {t('ok')}
          </button>
        </div>
      </form>
    </Overlay>
  )
}

const pad = (n: number) => String(n).padStart(2, '0')
