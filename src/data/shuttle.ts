import type { LatLng } from './types'

/**
 * Simulated schedule from the team's input package (02_data/shuttle_simulated.json):
 * Mon–Fri, Loyola departures every 15 min from 07:30 to 19:00; SGW departs 5 min earlier.
 * Not real Concordia data. "*" marks the last bus.
 */
const fmt = (m: number) => `${Math.floor(m / 60)}:${String(m % 60).padStart(2, '0')}`
const LOY_MIN = Array.from({ length: (19 * 60 - (7 * 60 + 30)) / 15 + 1 }, (_, i) => 7 * 60 + 30 + i * 15)
export const LOY_DEPARTURES = LOY_MIN.map((m, i) => fmt(m) + (i === LOY_MIN.length - 1 ? '*' : ''))
export const SGW_DEPARTURES = LOY_MIN.map((m, i) => fmt(m - 5) + (i === LOY_MIN.length - 1 ? '*' : ''))

/** Simulated delays: e.g. 13:10 from SGW is on time, 13:15 from Loyola is delayed 5 min (spec M27). */
export const delayFor = (campus: 'SGW' | 'LOY', index: number) =>
  campus === 'LOY' ? (index % 4 === 3 ? 5 : 0) : index % 4 === 1 ? 5 : 0

export const BUS_STOPS = {
  SGW: { pos: { lat: 45.49708, lng: -73.57852 } },
  LOY: { pos: { lat: 45.45822, lng: -73.63887 } },
}

/** Rough path of the shuttle between the two campuses (SGW → LOY). */
export const SHUTTLE_ROUTE: LatLng[] = [
  { lat: 45.49708, lng: -73.57852 },
  { lat: 45.49485, lng: -73.58085 },
  { lat: 45.49095, lng: -73.58525 },
  { lat: 45.48505, lng: -73.59335 },
  { lat: 45.47825, lng: -73.60255 },
  { lat: 45.47255, lng: -73.61315 },
  { lat: 45.46705, lng: -73.62215 },
  { lat: 45.46205, lng: -73.63065 },
  { lat: 45.45985, lng: -73.63555 },
  { lat: 45.45822, lng: -73.63887 },
]

/** One-way trip duration in minutes used by the simulated tracker. */
export const TRIP_MINUTES = 30
