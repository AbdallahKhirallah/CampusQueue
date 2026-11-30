import type { HoursRule, Service } from '../data/types'
import type { Lang } from './i18n'

import { ACTIVE_PRESET } from './presets'

/**
 * Simulated demo clock (spec Section 4).
 * ?preset=T1 loads a scenario; ?time=13:00&day=2 sets the clock (0 = Sunday);
 * &paused=1 stops the clock; &speed=10 runs it 10× faster.
 */
const loadedAt = Date.now()
const params = new URLSearchParams(window.location.search)
export const CLOCK_PAUSED = params.get('paused') === '1'
export const CLOCK_SPEED = Math.max(1, Number(params.get('speed')) || 1)
/** R1-04: a test session (preset, ?time= test link or paused clock) shows the same values on every load and refresh. */
export const TEST_SESSION = CLOCK_PAUSED || !!ACTIVE_PRESET || params.has('time')
const startClock: Date = (() => {
  const d = new Date(loadedAt)
  d.setSeconds(0, 0)
  const time = ACTIVE_PRESET?.time ?? params.get('time')
  const day = ACTIVE_PRESET ? String(ACTIVE_PRESET.day) : params.get('day')
  const t = time?.match(/^(\d{1,2}):(\d{2})$/)
  if (t) d.setHours(Number(t[1]), Number(t[2]), 0, 0)
  if (day !== null && /^[0-6]$/.test(day)) d.setDate(d.getDate() + ((Number(day) - d.getDay() + 7) % 7))
  return d
})()

/** The app clock at load (R2-02: sample report times are counted from here). */
export const CLOCK_START = startClock

export const getNow = () =>
  CLOCK_PAUSED ? new Date(startClock) : new Date(startClock.getTime() + (Date.now() - loadedAt) * CLOCK_SPEED)

export const toMinutes = (hm: string) => {
  const [h, m] = hm.replace('*', '').split(':').map(Number)
  return h * 60 + m
}
export const minutesOfDay = (d: Date) => d.getHours() * 60 + d.getMinutes() + d.getSeconds() / 60

export const formatClock = (mins: number, lang: Lang) => {
  const h = Math.floor(mins / 60) % 24
  const m = Math.round(mins % 60)
  if (lang === 'fr') return m ? `${h} h ${String(m).padStart(2, '0')}` : `${h} h`
  const suffix = h >= 12 ? 'PM' : 'AM'
  const h12 = h % 12 === 0 ? 12 : h % 12
  return `${h12}:${String(m).padStart(2, '0')} ${suffix}`
}

export const formatDuration = (mins: number) => {
  const h = Math.floor(mins / 60)
  const m = mins % 60
  if (!h) return `${m} min`
  return m ? `${h}h ${String(m).padStart(2, '0')}m` : `${h}h`
}

const DAY_NAMES: Record<Lang, string[]> = {
  en: ['Sun', 'Mon', 'Tue', 'Wed', 'Thu', 'Fri', 'Sat'],
  fr: ['Dim', 'Lun', 'Mar', 'Mer', 'Jeu', 'Ven', 'Sam'],
}
export const dayName = (day: number, lang: Lang) => DAY_NAMES[lang][day]

/** Monday-first order so ranges like "Mon - Fri" and "Sat - Sun" read naturally. */
const WEEK = [1, 2, 3, 4, 5, 6, 0]

/** Turns [1,2,3,5] into "Mon - Wed, Fri". */
export const formatDays = (days: number[], lang: Lang) => {
  const idx = WEEK.map((d, i) => (days.includes(d) ? i : -1)).filter((i) => i >= 0)
  const runs: number[][] = []
  for (const i of idx) {
    const last = runs[runs.length - 1]
    if (last && i === last[last.length - 1] + 1) last.push(i)
    else runs.push([i])
  }
  return runs
    .map((r) => {
      const a = dayName(WEEK[r[0]], lang)
      const b = dayName(WEEK[r[r.length - 1]], lang)
      return r.length === 1 ? a : r.length === 2 ? `${a}, ${b}` : `${a} - ${b}`
    })
    .join(', ')
}

/** Rows for the opening-hours block, including a "Closed" row for uncovered days. */
export const hoursRows = (service: Service, lang: Lang, closedLabel: string) => {
  const rows = service.hours.map((r: HoursRule) => ({
    days: formatDays(r.days, lang),
    hours: `${formatClock(toMinutes(r.open), lang)} - ${formatClock(toMinutes(r.close), lang)}`,
  }))
  const covered = new Set(service.hours.flatMap((r) => r.days))
  const closedDays = WEEK.filter((d) => !covered.has(d))
  if (closedDays.length) rows.push({ days: formatDays(closedDays, lang), hours: closedLabel })
  return rows
}

export type OpenState =
  | { open: true; closesAt: number }
  | { open: false; opensAt: { dayOffset: number; day: number; minutes: number } | null }

export const openState = (service: Service, now: Date): OpenState => {
  const today = now.getDay()
  const cur = minutesOfDay(now)
  for (const r of service.hours) {
    if (r.days.includes(today) && cur >= toMinutes(r.open) && cur < toMinutes(r.close)) {
      return { open: true, closesAt: toMinutes(r.close) }
    }
  }
  for (let offset = 0; offset < 7; offset++) {
    const day = (today + offset) % 7
    const opens = service.hours
      .filter((r) => r.days.includes(day))
      .map((r) => toMinutes(r.open))
      .filter((m) => offset > 0 || m > cur)
      .sort((a, b) => a - b)
    if (opens.length) return { open: false, opensAt: { dayOffset: offset, day, minutes: opens[0] } }
  }
  return { open: false, opensAt: null }
}
