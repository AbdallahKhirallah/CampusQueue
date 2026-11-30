import type { Building, Campus, LatLng } from './types'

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
  // Version 3: Loyola buildings restored (they were in the first version of the website). Positions approximate, floors sample values.
  { id: 'CC', code: 'CC', name: 'Central Building', nameFr: 'Pavillon central', campus: 'LOY', pos: { lat: 45.45832, lng: -73.64042 }, floors: 3 },
  { id: 'SC', code: 'SC', name: 'Student Centre', nameFr: 'Centre étudiant', campus: 'LOY', pos: { lat: 45.45903, lng: -73.63905 }, floors: 2 },
  { id: 'SP', code: 'SP', name: 'Science Pavilion', nameFr: 'Pavillon des sciences', campus: 'LOY', pos: { lat: 45.45737, lng: -73.64165 }, floors: 4 },
  { id: 'VL', code: 'VL', name: 'Vanier Library', nameFr: 'Bibliothèque Vanier', campus: 'LOY', pos: { lat: 45.45871, lng: -73.63840 }, floors: 3 },
  { id: 'CJ', code: 'CJ', name: 'Communication & Journalism', nameFr: 'Communication et journalisme', campus: 'LOY', pos: { lat: 45.45732, lng: -73.64030 }, floors: 3 },
]

export const buildingById = (id: string | null | undefined) =>
  BUILDINGS.find((b) => b.id === id) ?? null

/** R1-05: every floor of a building, ground floor (0) first. */
export const floorsOf = (b: Building | null) => Array.from({ length: (b?.floors ?? 0) + 1 }, (_, i) => i)

export const buildingsFor = (campus: Campus) => BUILDINGS.filter((b) => b.campus === campus)

/**
 * R2-04: main campus buildings shown on the map as labelled landmarks (orientation only, no verdicts).
 * The buildings above are included; the extra ones below are only landmarks: they are not offered in
 * From / To and have no walking times, so the calculation does not change. Positions are approximate.
 */
export interface Landmark {
  code: string
  name: string
  nameFr?: string
  campus: Campus
  pos: LatLng
}
export const EXTRA_LANDMARKS: Landmark[] = [
  { code: 'ER', name: 'ER Building', nameFr: 'Pavillon ER', campus: 'SGW', pos: { lat: 45.49660, lng: -73.58005 } },
  { code: 'FB', name: 'Faubourg Building', nameFr: 'Pavillon Faubourg', campus: 'SGW', pos: { lat: 45.49455, lng: -73.57785 } },
  { code: 'GN', name: 'Grey Nuns Building', nameFr: 'Pavillon des Sœurs Grises', campus: 'SGW', pos: { lat: 45.49360, lng: -73.57735 } },
]
export const landmarksFor = (campus: Campus): Landmark[] => [...BUILDINGS, ...EXTRA_LANDMARKS].filter((b) => b.campus === campus)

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
