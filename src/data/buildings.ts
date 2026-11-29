import type { Building, Campus } from './types'

/**
 * Buildings from the team's input package (02_data/buildings.json). JMSB keeps the id "MB".
 * R1-05: `floors` = highest floor above ground, team-supplied sample values used only for the floor picker.
 */
export const BUILDINGS: Building[] = [
  // SGW (Downtown)
  { id: 'MB', code: 'MB', name: 'JMSB', campus: 'SGW', pos: { lat: 45.49535, lng: -73.57906 }, floors: 15 },
  { id: 'H', code: 'H', name: 'Hall Building', nameFr: 'Pavillon Hall', campus: 'SGW', pos: { lat: 45.49719, lng: -73.57895 }, floors: 12 },
  { id: 'LB', code: 'LB', name: 'LB Building', nameFr: 'Pavillon LB', campus: 'SGW', pos: { lat: 45.49691, lng: -73.57787 }, floors: 9 },
  { id: 'EV', code: 'EV', name: 'EV Building', nameFr: 'Pavillon EV', campus: 'SGW', pos: { lat: 45.49555, lng: -73.57782 }, floors: 17 },
  { id: 'GM', code: 'GM', name: 'GM Building', nameFr: 'Pavillon GM', campus: 'SGW', pos: { lat: 45.49597, lng: -73.57885 }, floors: 9 },
  { id: 'CL', code: 'CL', name: 'CL Building', nameFr: 'Pavillon CL', campus: 'SGW', pos: { lat: 45.49427, lng: -73.57912 }, floors: 6 },
  // Loyola (NDG)
  { id: 'AD', code: 'AD', name: 'Administration Building', nameFr: 'Pavillon administratif', campus: 'LOY', pos: { lat: 45.45803, lng: -73.63965 }, floors: 3 },
]

export const buildingById = (id: string | null | undefined) =>
  BUILDINGS.find((b) => b.id === id) ?? null

/** R1-05: every floor of a building, ground floor (0) first. */
export const floorsOf = (b: Building | null) => Array.from({ length: (b?.floors ?? 0) + 1 }, (_, i) => i)

export const buildingsFor = (campus: Campus) => BUILDINGS.filter((b) => b.campus === campus)

/** Defaults for the From / To fields (spec T1: JMSB → CL). */
export const DEFAULT_ROUTE: Record<Campus, { from: string; to: string }> = {
  SGW: { from: 'MB', to: 'CL' },
  LOY: { from: 'AD', to: 'AD' },
}

/** Where "use my current location" pretends the phone is. */
export const MOCK_GPS: Record<Campus, { lat: number; lng: number }> = {
  SGW: { lat: 45.4955, lng: -73.5792 },
  LOY: { lat: 45.4589, lng: -73.6398 },
}

export const CAMPUS_CENTER: Record<Campus, { lat: number; lng: number }> = {
  SGW: { lat: 45.4959, lng: -73.5785 },
  LOY: { lat: 45.4583, lng: -73.6398 },
}
