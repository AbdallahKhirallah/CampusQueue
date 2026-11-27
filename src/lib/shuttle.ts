import { LOY_DEPARTURES, SGW_DEPARTURES, SHUTTLE_ROUTE, TRIP_MINUTES } from '../data/shuttle'
import type { LatLng } from '../data/types'
import { alongPath } from './geo'
import { minutesOfDay, toMinutes } from './time'

export const isServiceDay = (now: Date) => now.getDay() >= 1 && now.getDay() <= 5

export interface ActiveBus {
  id: string
  heading: 'SGW' | 'LOY'
  pos: LatLng
  eta: number
}

const REVERSED = [...SHUTTLE_ROUTE].reverse()

/** Simulated live positions: every scheduled departure is a bus driving the route for TRIP_MINUTES. */
export const activeBuses = (now: Date): ActiveBus[] => {
  if (!isServiceDay(now)) return []
  const cur = minutesOfDay(now)
  const buses: ActiveBus[] = []
  const add = (deps: string[], from: 'SGW' | 'LOY') => {
    for (const d of deps) {
      const elapsed = cur - toMinutes(d)
      if (elapsed >= 0 && elapsed < TRIP_MINUTES) {
        buses.push({
          id: `${from}-${d}`,
          heading: from === 'SGW' ? 'LOY' : 'SGW',
          pos: alongPath(from === 'SGW' ? SHUTTLE_ROUTE : REVERSED, elapsed / TRIP_MINUTES),
          eta: Math.ceil(TRIP_MINUTES - elapsed),
        })
      }
    }
  }
  add(SGW_DEPARTURES, 'SGW')
  add(LOY_DEPARTURES, 'LOY')
  return buses.sort((a, b) => a.eta - b.eta)
}

/** Index of the next departure in a column, or -1. */
export const nextIndex = (deps: string[], now: Date) => {
  if (!isServiceDay(now)) return -1
  const cur = minutesOfDay(now)
  return deps.findIndex((d) => toMinutes(d) >= cur)
}
