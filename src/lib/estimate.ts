/**
 * CampusQueue calculation (spec Section 5). Pure functions with no React or DOM, used by
 * every screen so Home and the result screen can never disagree. Self-contained so it
 * can be unit-tested with `node --test`.
 */
import type { Campus, HoursRule, Service } from '../data/types'

export type FitStatus = 'fits' | 'maybe' | 'nofit'

export interface RouteContext {
  /** Minutes available before class, or null when no time is set (message M1). */
  available: number | null
  from: { building: string; floor: number; campus: Campus } | null
  to: string | null
  day: number // 0 = Sunday
  minutes: number // minutes since midnight
  walk: (a: string, b: string) => number | null
}

export interface Evaluation {
  /** null when no verdict can be shown (no time set, other campus, no route). */
  status: FitStatus | null
  /** M13 reason or the closed message. */
  reason: string | null
  closed: boolean
  otherCampus: boolean
  noRoute: boolean
  walkTo: number
  walkBack: number
  floorPenalty: number
  wait: [number, number]
  service: [number, number]
  best: number
  worst: number
  available: number | null
}

const DAY_NAMES = ['Sunday', 'Monday', 'Tuesday', 'Wednesday', 'Thursday', 'Friday', 'Saturday']

export const hhmm = (s: string) => {
  const [h, m] = s.split(':').map(Number)
  return h * 60 + m
}

/** 780 → "1:00 PM" (format used in the spec's messages). */
export const formatTime = (minutes: number) => {
  const total = Math.floor(minutes) % 1440
  const h = Math.floor(total / 60)
  const m = total % 60
  return `${h % 12 === 0 ? 12 : h % 12}:${String(m).padStart(2, '0')} ${h < 12 ? 'AM' : 'PM'}`
}

/** Totals shown to users are rounded up to whole minutes. */
export const roundUp = (x: number) => Math.ceil(x - 1e-9)

export const makeWalk = (pairs: [string, string, number][]) => {
  const map = new Map<string, number>()
  for (const [a, b, m] of pairs) {
    map.set(`${a}|${b}`, m)
    map.set(`${b}|${a}`, m)
  }
  return (a: string, b: string): number | null => (a === b ? 0 : (map.get(`${a}|${b}`) ?? null))
}

const hoursOn = (hours: HoursRule[], day: number) => hours.find((r) => r.days.includes(day)) ?? null

function nextOpening(service: Service, day: number) {
  for (let i = 1; i <= 7; i++) {
    const d = (day + i) % 7
    const r = hoursOn(service.hours, d)
    if (r) return { day: d, offset: i, open: hhmm(r.open) }
  }
  return null
}

function nextText(service: Service, day: number) {
  const n = nextOpening(service, day)
  if (!n) return ''
  const t = formatTime(n.open)
  if (service.category === 'advising') return `Next office hours: ${DAY_NAMES[n.day]} at ${t}.`
  return n.offset === 1 ? `Next open tomorrow at ${t}.` : `Next open ${DAY_NAMES[n.day]} at ${t}.`
}

/** Closed rule at arrival: not open that day, arrival before opening, or arrival not before closing. */
export function closedAtArrival(service: Service, day: number, arrival: number): string | null {
  const r = hoursOn(service.hours, day)
  if (!r) return `Closed today. ${nextText(service, day)}`
  const open = hhmm(r.open)
  const close = hhmm(r.close)
  if (arrival < open) return `Opens at ${formatTime(open)}. You would arrive before it opens.`
  if (arrival >= close) return `Closes at ${formatTime(close)}. ${nextText(service, day)}`
  return null
}

export function evaluate(service: Service, wait: [number, number], ctx: RouteContext): Evaluation {
  const base: Evaluation = {
    status: null, reason: null, closed: false, otherCampus: false, noRoute: false,
    walkTo: 0, walkBack: 0, floorPenalty: 0, wait, service: service.service, best: 0, worst: 0,
    available: ctx.available,
  }
  if (ctx.from && ctx.from.campus !== service.campus) return { ...base, otherCampus: true }
  if (!ctx.from) return { ...base, noRoute: true }
  const floorPenalty = ctx.from.floor !== 0 ? 1 : 0
  const w1 = ctx.walk(ctx.from.building, service.building)
  const w2 = ctx.to ? ctx.walk(service.building, ctx.to) : 0
  if (w1 === null || w2 === null) return { ...base, noRoute: true }
  const walkTo = w1 + floorPenalty
  const best = roundUp(walkTo + wait[0] + service.service[0] + w2)
  const worst = roundUp(walkTo + wait[1] + service.service[1] + w2)
  const closedMessage = closedAtArrival(service, ctx.day, ctx.minutes + walkTo)
  const ev: Evaluation = { ...base, walkTo, walkBack: w2, floorPenalty, best, worst }
  const a = ctx.available
  if (closedMessage) return { ...ev, status: 'nofit', reason: closedMessage, closed: true }
  if (a === null) return ev
  if (worst <= a) return { ...ev, status: 'fits', reason: `Even in the worst case this takes ${worst} min. You have ${a}.` }
  if (best <= a) return { ...ev, status: 'maybe', reason: `Fits only if the wait is short. Worst case ${worst} of ${a} min.` }
  return { ...ev, status: 'nofit', reason: `Even the best case takes ${best} min. You have ${a}.` }
}

/** "Try instead": same category and campus, open, not the current one; Fits first, then Uncertain, by worst case. */
export function alternatives(all: Service[], current: Service, evalFn: (s: Service) => Evaluation) {
  const rank = { fits: 0, maybe: 1, nofit: 2 }
  return all
    .filter((s) => s.id !== current.id && s.category === current.category && s.campus === current.campus)
    .map((s) => ({ s, ev: evalFn(s) }))
    .filter(({ ev }) => !ev.closed && (ev.status === 'fits' || ev.status === 'maybe'))
    .sort((x, y) => rank[x.ev.status!] - rank[y.ev.status!] || x.ev.worst - y.ev.worst)
}

/** "Other" minutes field (M3–M7). 240 is valid. */
export function validateMinutes(raw: string): { value: number } | { error: string } {
  const s = (raw ?? '').trim()
  if (s === '') return { error: 'Enter how many minutes you have, from 1 to 240.' }
  if (!/^-?\d+$/.test(s)) return { error: 'Use numbers only, for example 30.' }
  const n = Number(s)
  if (n < 1) return { error: 'Enter at least 1 minute.' }
  if (n > 240) return { error: 'Enter 240 minutes or less.' }
  return { value: n }
}

/** Next-class time (M8) and building (M9). */
export function validateNextClass(start: number | null, building: string | null, now: number) {
  const errors: { time?: string; building?: string } = {}
  if (start === null) errors.time = 'Enter the start time of your next class.'
  else if (start <= Math.floor(now)) errors.time = `That time has already passed. Enter a time after ${formatTime(now)}.`
  if (!building) errors.building = 'Choose the building of your next class.'
  return errors
}

/** Old-estimate warning (M14), only when it is really true. */
export const staleMessage = (minutesAgo: number) =>
  minutesAgo > 60 ? `This estimate is over an hour old (updated ${Math.floor(minutesAgo)} min ago) and may be wrong.` : null

/** Simulated drift on refresh, staying within the original range. k = refresh count. */
export function drift(base: [number, number], k: number): [number, number] {
  if (base[1] - base[0] < 2) return base
  const step = k % 3
  if (step === 1) return [base[0], base[1] - 1]
  if (step === 2) return [base[0] + 1, base[1]]
  return base
}
