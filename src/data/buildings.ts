import type { Building, Campus } from './types'

export const BUILDINGS: Building[] = [
  // SGW (Downtown)
  { id: 'MB', code: 'MB', name: 'JMSB', campus: 'SGW', pos: { lat: 45.49535, lng: -73.57906 } },
  { id: 'H', code: 'H', name: 'Hall Building', campus: 'SGW', pos: { lat: 45.49719, lng: -73.57895 } },
  { id: 'EV', code: 'EV', name: 'EV Building', campus: 'SGW', pos: { lat: 45.49555, lng: -73.57782 } },
  { id: 'LB', code: 'LB', name: 'LB Building', campus: 'SGW', pos: { lat: 45.49691, lng: -73.57787 } },
  { id: 'GM', code: 'GM', name: 'GM Building', campus: 'SGW', pos: { lat: 45.49597, lng: -73.57885 } },
  { id: 'CL', code: 'CL', name: 'CL Building', campus: 'SGW', pos: { lat: 45.49427, lng: -73.57912 } },
  { id: 'FG', code: 'FG', name: 'Faubourg Building', campus: 'SGW', pos: { lat: 45.49414, lng: -73.57836 } },
  { id: 'GN', code: 'GN', name: 'Grey Nuns Building', campus: 'SGW', pos: { lat: 45.49355, lng: -73.57655 } },
  // Loyola (NDG)
  { id: 'AD', code: 'AD', name: 'Administration Building', campus: 'LOY', pos: { lat: 45.45803, lng: -73.63965 } },
  { id: 'CC', code: 'CC', name: 'Central Building', campus: 'LOY', pos: { lat: 45.45832, lng: -73.64042 } },
  { id: 'SC', code: 'SC', name: 'Student Centre', campus: 'LOY', pos: { lat: 45.45903, lng: -73.63905 } },
  { id: 'SP', code: 'SP', name: 'Science Pavilion', campus: 'LOY', pos: { lat: 45.45737, lng: -73.64165 } },
  { id: 'VL', code: 'VL', name: 'Vanier Library', campus: 'LOY', pos: { lat: 45.45906, lng: -73.63855 } },
  { id: 'CJ', code: 'CJ', name: 'Communication & Journalism', campus: 'LOY', pos: { lat: 45.45732, lng: -73.64030 } },
]

export const buildingById = (id: string | null | undefined) =>
  BUILDINGS.find((b) => b.id === id) ?? null

export const buildingsFor = (campus: Campus) => BUILDINGS.filter((b) => b.campus === campus)

/** Defaults used to pre-fill the "from / to" fields, matching the prototype's JMSB → CL example. */
export const DEFAULT_ROUTE: Record<Campus, { from: string; to: string }> = {
  SGW: { from: 'MB', to: 'CL' },
  LOY: { from: 'VL', to: 'CC' },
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
