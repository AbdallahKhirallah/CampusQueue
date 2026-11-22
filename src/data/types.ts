export type Campus = 'SGW' | 'LOY'
export type LatLng = { lat: number; lng: number }

export interface Building {
  id: string
  code: string
  name: string
  campus: Campus
  pos: LatLng
}

/** Day numbers follow Date#getDay(): 0 = Sunday … 6 = Saturday. */
export interface HoursRule {
  days: number[]
  open: string // "HH:MM" 24h
  close: string
}

export type Category = 'food' | 'admin' | 'health'

export interface Service {
  id: string
  name: string
  shortName?: string
  campus: Campus
  category: Category
  location: string // e.g. "LB Building"
  pos: LatLng
  hours: HoursRule[]
  /** Typical wait range (minutes) used as the baseline for predictions. */
  baseWait: [number, number]
  /** Time at the counter once it's your turn (minutes). */
  serviceTime: number
}
