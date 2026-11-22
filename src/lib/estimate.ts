import type { Building, Service } from '../data/types'
import { walkMinutes } from './geo'
import { minutesOfDay, openState, type OpenState } from './time'

export type FitStatus = 'fits' | 'maybe' | 'nofit'
export type NoFitReason = 'closed' | 'closing' | 'tooLong'

export interface Prediction {
  wait: [number, number]
  updatedAt: number // epoch ms (in app clock)
  source: 'model' | 'report'
}

export interface Evaluation {
  status: FitStatus
  reason: NoFitReason | null
  open: OpenState
  walkTo: number
  walkBack: number
  wait: [number, number]
  serviceTime: number
  best: number
  worst: number
}

/** Busier around lunch and class changes — the "past data" the prototype mentions. */
export const crowdFactor = (now: Date) => {
  const m = minutesOfDay(now)
  if (m >= 11 * 60 + 30 && m <= 13 * 60 + 30) return 1.3
  if ((m % 60 >= 45 || m % 60 <= 10) && m >= 8 * 60 && m <= 18 * 60) return 1.15
  return 1
}

export const modelPrediction = (service: Service, now: Date): Prediction => {
  const f = crowdFactor(now)
  const jitter = () => 0.85 + Math.random() * 0.3
  const lo = Math.max(1, Math.round(service.baseWait[0] * f * jitter()))
  const hi = Math.max(lo + 2, Math.round(service.baseWait[1] * f * jitter()))
  return { wait: [lo, hi], updatedAt: now.getTime(), source: 'model' }
}

/** Blend a student's reported wait into the current prediction. */
export const applyReport = (p: Prediction, reported: number, now: Date): Prediction => {
  const mid = (p.wait[0] + p.wait[1]) / 2
  const newMid = mid * 0.3 + reported * 0.7
  const half = Math.max(1, Math.min(((p.wait[1] - p.wait[0]) / 2) * 0.6, newMid * 0.35))
  const lo = Math.max(0, Math.round(newMid - half))
  return { wait: [lo, Math.max(lo + 1, Math.round(newMid + half))], updatedAt: now.getTime(), source: 'report' }
}

export const evaluate = (
  service: Service,
  prediction: Prediction,
  available: number,
  from: Building | null,
  to: Building | null,
  now: Date,
): Evaluation => {
  const walkTo = from ? walkMinutes(from.pos, service.pos) : 0
  const walkBack = to ? walkMinutes(service.pos, to.pos) : 0
  const [wMin, wMax] = prediction.wait
  const best = walkTo + wMin + service.serviceTime + walkBack
  const worst = walkTo + wMax + service.serviceTime + walkBack
  const open = openState(service, now)
  const base = { open, walkTo, walkBack, wait: prediction.wait, serviceTime: service.serviceTime, best, worst }

  if (!open.open) return { ...base, status: 'nofit', reason: 'closed' }

  // Must be served before closing time.
  const minutesLeftOpen = open.closesAt - minutesOfDay(now)
  const servedBest = walkTo + wMin + service.serviceTime
  const servedWorst = walkTo + wMax + service.serviceTime
  if (servedBest > minutesLeftOpen) return { ...base, status: 'nofit', reason: 'closing' }

  if (worst <= available && servedWorst <= minutesLeftOpen) return { ...base, status: 'fits', reason: null }
  if (best <= available) return { ...base, status: 'maybe', reason: null }
  return { ...base, status: 'nofit', reason: 'tooLong' }
}
