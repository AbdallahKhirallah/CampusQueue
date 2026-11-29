import { CirclePlus, X } from 'lucide-react'
import { useState } from 'react'
import { formatTime } from '../lib/estimate'
import { useApp } from '../state/context'
import { TimePickerDialog } from './TimePickerDialog'

const PRESETS = [15, 30, 45]

export function TimeSelector() {
  const { t, settings, availability, setAvailability, availableMinutes, now, lastUpdate } = useApp()
  const [picker, setPicker] = useState<'minutes' | 'clock' | null>(null)
  const nowMin = now.getHours() * 60 + now.getMinutes()

  const custom =
    availability.kind === 'until'
      ? t('classAt', { t: formatTime(availability.at, settings.lang) })
      : availability.kind === 'duration'
        ? t('min', { n: availability.minutes })
        : null

  return (
    <section aria-labelledby="time-q" className="rounded-lg border border-neutral-200 px-4 pt-3 pb-3 shadow-[0_1px_3px_rgba(0,0,0,0.06)]">
      <h2 id="time-q" className="text-[15px] font-medium">{t('timeQuestion')}</h2>
      <div role="group" aria-label={t('freeTime')} className="mt-3 flex justify-between gap-2">
        {PRESETS.map((m) => {
          const active = availability.kind === 'preset' && availability.minutes === m
          return (
            <button
              key={m}
              aria-pressed={active}
              onClick={() => setAvailability({ kind: 'preset', minutes: m, setAt: nowMin }, m)}
              className={`min-h-11 rounded-md px-3 text-[15px] transition-colors ${
                active ? 'bg-brand text-white shadow-sm' : 'bg-chip text-neutral-800 active:bg-neutral-300'
              }`}
            >
              {t('mins', { n: m })}
            </button>
          )
        })}
      </div>
      <div className="mt-2 flex min-h-11 items-center justify-between gap-2">
        {custom ? (
          <span className="inline-flex items-center gap-1 rounded-md bg-brand py-1 pr-1 pl-3 text-sm text-white">
            <button className="min-h-9" onClick={() => setPicker(availability.kind === 'until' ? 'clock' : 'minutes')}>{custom}</button>
            <button
              aria-label={t('clearCustom')}
              onClick={() => setAvailability({ kind: 'none' })}
              className="flex h-9 w-9 items-center justify-center rounded hover:bg-white/20"
            >
              <X size={14} />
            </button>
          </span>
        ) : (
          <button onClick={() => setPicker('clock')} className="min-h-11 text-left text-[15px] font-medium text-brand-tab underline underline-offset-2">
            {t('useNextClass')}
          </button>
        )}
        <button aria-label={t('customTime')} onClick={() => setPicker('minutes')} className="-mr-1 flex h-11 w-11 items-center justify-center rounded-full">
          <CirclePlus size={30} strokeWidth={2.4} />
        </button>
      </div>
      <p className="mt-1 text-[15px]">
        {availableMinutes === null ? <span className="text-neutral-600">{t('noTime')}</span> : <strong>{t('minLeft', { n: availableMinutes })}</strong>}
      </p>
      <p className="text-sm text-neutral-600">{t('updatedLine', { t: formatTime(lastUpdate.getHours() * 60 + lastUpdate.getMinutes(), settings.lang) })}</p>
      {picker && <TimePickerDialog mode={picker} onClose={() => setPicker(null)} />}
    </section>
  )
}
