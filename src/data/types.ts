export type Campus = 'SGW' | 'LOY'
export type LatLng = { lat: number; lng: number }

export interface Building {
  id: string
  code: string
  name: string
  /** R1-08: French name, when it differs. */
  nameFr?: string
  campus: Campus
  pos: LatLng
  /** R1-05: highest floor above ground (sample value). Floors offered: ground … floors. */
  floors: number
}

/** Day numbers follow Date#getDay(): 0 = Sunday … 6 = Saturday. */
export interface HoursRule {
  days: number[]
  open: string // "HH:MM" 24h
  close: string
}

export type Category = 'food' | 'admin' | 'advising' | 'health'

/** Service data from the team's input package (CampusQueue_ClaudeCode_Input/02_data/services.json). */
export interface Service {
  id: string
  name: string
  shortName?: string
  /** R1-08: French names, when they differ. */
  nameFr?: string
  shortNameFr?: string
  /** Fictional name ("sample name"), e.g. LB Café. */
  fictional?: boolean
  campus: Campus
  category: Category
  building: string // building id, e.g. "LB"
  floor: number
  location: string // display label, e.g. "LB Building"
  pos: LatLng
  hours: HoursRule[]
  /** Wait range in minutes [min, max]. */
  wait: [number, number]
  /** Time at the counter in minutes [min, max]. */
  service: [number, number]
  estimate: { source: string; updatedMinutesAgo: number }
  /** R2-02: recent student wait reports, sample data (minutes before the app clock started; wait in minutes). */
  sampleReports: { minutesAgo: number; wait: number }[]
}
