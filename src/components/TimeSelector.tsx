import { CirclePlus, X } from 'lucide-react'
import { useState } from 'react'
import { formatClock, formatDuration } from '../lib/time'
import { useApp } from '../state/context'
import { TimePickerDialog } from './TimePickerDialog'

const PRESETS = [15, 30, 45]

export function TimeSelector() {
  const { t, availability, setAvailability, availableMinutes, settings } = useApp()
  const [pickerOpen, setPickerOpen] = useState(false)

  const custom =
    availability.kind === 'until'
      ? `${t('classAt', { t: formatClock(availability.at, settings.lang) })} · ${formatDuration(availableMinutes)}`
      : availability.kind === 'duration'
        ? formatDuration(availability.minutes)
        : null

  return (
    <section className="rounded-lg border border-neutral-200 px-4 pt-3 pb-2 shadow-[0_1px_3px_rgba(0,0,0,0.06)]">
      <h2 className="text-[15px] font-medium">{t('timeQuestion')}</h2>
      <div className="mt-3 flex justify-between gap-2">
        {PRESETS.map((m) => {
          const active = availability.kind === 'preset' && availability.minutes === m
          return (
            <button
              key={m}
              aria-pressed={active}
              onClick={() => setAvailability({ kind: 'preset', minutes: m })}
              className={`rounded-md px-3 py-1.5 text-[15px] transition-colors ${
                active ? 'bg-brand text-white shadow-sm' : 'bg-chip text-neutral-800 active:bg-neutral-300'
              }`}
            >
              {t('mins', { n: m })}
            </button>
          )
        })}
      </div>
      <div className="mt-2 flex min-h-9 items-center justify-between gap-2">
        {custom ? (
          <span className="inline-flex items-center gap-1 rounded-md bg-brand py-1 pr-1 pl-3 text-sm text-white">
            <button onClick={() => setPickerOpen(true)}>{custom}</button>
            <button
              aria-label={t('clearCustom')}
              onClick={() => setAvailability({ kind: 'preset', minutes: 30 })}
              className="rounded p-0.5 hover:bg-white/20"
            >
              <X size={14} />
            </button>
          </span>
        ) : (
          <span />
        )}
        <button aria-label={t('customTime')} onClick={() => setPickerOpen(true)} className="-mr-1 rounded-full p-0.5">
          <CirclePlus size={30} strokeWidth={2.4} />
        </button>
      </div>
      {pickerOpen && <TimePickerDialog onClose={() => setPickerOpen(false)} />}
    </section>
  )
}
