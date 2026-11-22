import type { LatLng } from './types'

/** Fall departure times, Monday – Thursday (from the prototype). "*" marks the last bus. */
export const LOY_DEPARTURES = [
  '9:15', '9:30', '9:45', '10:00', '10:15', '10:30', '10:45', '11:00', '11:15', '11:30',
  '11:45', '12:30', '12:45', '13:00', '13:15', '13:30', '13:45', '14:00', '14:15', '14:30',
  '14:45', '15:00', '15:15', '15:30', '15:45', '16:30', '16:45', '17:00', '17:15', '17:30',
  '17:45', '18:00', '18:15', '18:30*',
]
export const SGW_DEPARTURES = [
  '9:30', '9:45', '10:00', '10:15', '10:30', '10:45', '11:00', '11:15', '11:30', '12:15',
  '12:30', '12:45', '13:00', '13:15', '13:30', '13:45', '14:00', '14:15', '14:45', '15:00',
  '15:15', '15:30', '16:00', '16:15', '16:45', '17:00', '17:15', '17:30', '17:45', '18:00',
  '18:15', '18:30*',
]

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
export const TRIP_MINUTES = 25
