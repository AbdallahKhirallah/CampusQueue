/**
 * CampusQueue calculation (spec Section 5). Pure functions with no React or DOM, used by
 * every screen so Home and the result screen can never disagree. Self-contained so it
 * can be unit-tested with `node --test`.
 */
import type { Campus, HoursRule, Service } from '../data/types'
import { makeT, type Lang } from './i18n.ts'

export type FitStatus = 'fits' | 'maybe' | 'nofit'

export interface RouteContext {
  /** Minutes available before class, or null when no time is set (message M1). */
  available: number | null
  from: { building: string; floor: number; campus: Campus } | null
  to: string | null
  day: number // 0 = Sunday
  minutes: number // minutes since midnight
  walk: (a: string, b: string) => number | null
  /** Language of the reason and closed messages (R1-08). Default 'en'. */
  lang?: Lang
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


export const hhmm = (s: string) => {
  const [h, m] = s.split(':').map(Number)
  return h * 60 + m
}

/** 780 → "1:00 PM" (format used in the spec's messages); FR → "13 h". */
export const formatTime = (minutes: number, lang: Lang = 'en') => {
  const total = Math.floor(minutes) % 1440
  const h = Math.floor(total / 60)
  const m = total % 60
  if (lang === 'fr') return m ? `${h} h ${String(m).padStart(2, '0')}` : `${h} h`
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

function nextText(service: Service, day: number, lang: Lang) {
  const { t, list } = makeT(lang)
  const n = nextOpening(service, day)
  if (!n) return ''
  const time = formatTime(n.open, lang)
  const d = list('dayNamesFull')[n.day]
  if (service.category === 'advising') return t('nextOfficeHours', { d, t: time })
  return n.offset === 1 ? t('nextTomorrow', { t: time }) : t('nextDay', { d, t: time })
}

/** Closed rule at arrival: not open that day, arrival before opening, or arrival not before closing. */
export function closedAtArrival(service: Service, day: number, arrival: number, lang: Lang = 'en'): string | null {
  const { t } = makeT(lang)
  const r = hoursOn(service.hours, day)
  if (!r) return t('closedToday', { next: nextText(service, day, lang) })
  const open = hhmm(r.open)
  const close = hhmm(r.close)
  if (arrival < open) return t('opensArrive', { t: formatTime(open, lang) })
  if (arrival >= close) return t('closesAtNext', { t: formatTime(close, lang), next: nextText(service, day, lang) })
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
  const lang = ctx.lang ?? 'en'
  const { t } = makeT(lang)
  const closedMessage = closedAtArrival(service, ctx.day, ctx.minutes + walkTo, lang)
  const ev: Evaluation = { ...base, walkTo, walkBack: w2, floorPenalty, best, worst }
  const a = ctx.available
  if (closedMessage) return { ...ev, status: 'nofit', reason: closedMessage, closed: true }
  if (a === null) return ev
  if (worst <= a) return { ...ev, status: 'fits', reason: t('reasonFits', { w: worst, a }) }
  if (best <= a) return { ...ev, status: 'maybe', reason: t('reasonMaybe', { w: worst, a }) }
  return { ...ev, status: 'nofit', reason: t('reasonNofit', { b: best, a }) }
}

/**
 * "Try instead" (R2-01): same category and campus, open on arrival, not the current one, and only
 * options with a better verdict than the current one:
 *   current Uncertain   → Fits options only;
 *   current Doesn't fit → Fits options, then Uncertain ones (shown under "Might fit");
 *   current Fits / no verdict → none.
 * Within a verdict, sorted by worst case.
 */
export function alternatives(all: Service[], current: Service, evalFn: (s: Service) => Evaluation) {
  const rank = { fits: 0, maybe: 1, nofit: 2 }
  const cur = evalFn(current).status
  if (cur !== 'maybe' && cur !== 'nofit') return []
  return all
    .filter((s) => s.id !== current.id && s.category === current.category && s.campus === current.campus)
    .map((s) => ({ s, ev: evalFn(s) }))
    .filter(({ ev }) => !ev.closed && ev.status !== null && rank[ev.status] < rank[cur])
    .sort((x, y) => rank[x.ev.status!] - rank[y.ev.status!] || x.ev.worst - y.ev.worst)
}

/** "Other" minutes field (M3–M7). 240 is valid. */
export function validateMinutes(raw: string, lang: Lang = 'en'): { value: number } | { error: string } {
  const { t } = makeT(lang)
  const s = (raw ?? '').trim()
  if (s === '') return { error: t('errMinEmpty') }
  if (!/^-?\d+$/.test(s)) return { error: t('errMinNumbers') }
  const n = Number(s)
  if (n < 1) return { error: t('errMinLow') }
  if (n > 240) return { error: t('errMinHigh') }
  return { value: n }
}

/** Next-class time (M8) and building (M9). */
export function validateNextClass(start: number | null, building: string | null, now: number, lang: Lang = 'en') {
  const { t } = makeT(lang)
  const errors: { time?: string; building?: string } = {}
  if (start === null) errors.time = t('errClassTime')
  else if (start <= Math.floor(now)) errors.time = t('errClassPast', { t: formatTime(now, lang) })
  if (!building) errors.building = t('errClassBuilding')
  return errors
}

/**
 * R1-03: a class start typed as 1:15 means 1:15 PM when 1:15 AM has already passed and 1:15 PM has not
 * (24 h fields, but students say "1:15"). The converted time is shown before saving.
 */
export function resolveClassStart(h: number, m: number, now: number): number {
  const start = h * 60 + m
  if (h >= 1 && h < 12 && start <= Math.floor(now) && start + 720 > Math.floor(now)) return start + 720
  return start
}

/** Old-estimate warning (M14), only when it is really true. */
export const staleMessage = (minutesAgo: number, lang: Lang = 'en') =>
  minutesAgo > 60 ? makeT(lang).t('staleMsg', { n: Math.floor(minutesAgo) }) : null

/**
 * R1-04: waits after the k-th refresh. Test sessions (preset, ?time= test link or paused clock) always use the
 * sample values, so every participant and every load sees the same numbers. Drift only with the live clock.
 */
export const refreshedWait = (base: [number, number], k: number, testSession: boolean): [number, number] =>
  testSession ? base : drift(base, k)

/** Simulated drift on refresh, staying within the original range. k = refresh count. */
export function drift(base: [number, number], k: number): [number, number] {
  if (base[1] - base[0] < 2) return base
  const step = k % 3
  if (step === 1) return [base[0], base[1] - 1]
  if (step === 2) return [base[0] + 1, base[1]]
  return base
}

/**
 * R3-01: wait threshold for an Uncertain verdict, from the same numbers as the verdict (no change to how it
 * is decided). X = available − walk there − longest service − walk to class, rounded down: the visit fits
 * only if the wait is X min or less. null when there is no time set or no route.
 */
export function waitThreshold(ev: Evaluation): number | null {
  if (ev.available === null || ev.otherCampus || ev.noRoute) return null
  return Math.floor(ev.available - ev.walkTo - ev.service[1] - ev.walkBack + 1e-9)
}

/**
 * R3-02: the worst case as an explicit sum of its parts (walk there, longest wait, longest service, walk to
 * class). `exact` is the unrounded sum; `total` is the shown worst case (rounded up, equal to ev.worst).
 */
export function worstSum(ev: Evaluation) {
  const parts = { walk: ev.walkTo, wait: ev.wait[1], service: ev.service[1], walkBack: ev.walkBack }
  const exact = parts.walk + parts.wait + parts.service + parts.walkBack
  return { parts, exact, total: roundUp(exact) }
}
