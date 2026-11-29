import { createContext, useContext } from 'react'
import type { Building, Campus, Service } from '../data/types'
import type { Evaluation } from '../lib/estimate'
import type { Lang, makeT } from '../lib/i18n'

/** How the user set their free time. Chip and Other values count down with the clock (setAt = minute of day). */
export type Availability =
  | { kind: 'none' }
  | { kind: 'preset'; minutes: number; setAt: number }
  | { kind: 'duration'; minutes: number; setAt: number }
  | { kind: 'until'; at: number } // class start, minutes since midnight

export interface Settings {
  lang: Lang
  defaultCampus: Campus
}

export interface Estimate {
  wait: [number, number]
  updatedAt: number // epoch ms on the app clock
}

export interface AppState {
  now: Date
  settings: Settings
  saveSettings: (s: Settings) => void
  t: ReturnType<typeof makeT>['t']
  /** R1-08: name of a service or building in the selected language. */
  nm: (x: Named, short?: boolean) => string
  list: ReturnType<typeof makeT>['list']

  campus: Campus
  setCampus: (c: Campus) => void

  availability: Availability
  availableMinutes: number | null
  setAvailability: (a: Availability, announceMinutes?: number) => void

  from: Building | null
  fromFloor: number
  to: Building | null
  setRoute: (which: 'from' | 'to', buildingId: string | null) => void
  setFromFloor: (floor: number) => void

  estimates: Record<string, Estimate>
  estimateAge: (id: string) => number
  lastUpdate: Date
  evaluate: (s: Service) => Evaluation
  changed: Record<string, true>
  refreshing: boolean
  loadError: boolean
  refresh: () => void

  demo: { forceLoadError: boolean; forceReportFail: boolean }
  setDemo: (d: Partial<AppState['demo']>) => void
  setEstimateAge: (id: string, minutes: number) => void

  saved: string[]
  toggleSaved: (serviceId: string) => void

  toast: { id: number; message: string } | null
  showToast: (message: string) => void
}

export interface Named {
  name: string
  nameFr?: string
  shortName?: string
  shortNameFr?: string
}

export const AppContext = createContext<AppState | null>(null)

export const useApp = () => {
  const ctx = useContext(AppContext)
  if (!ctx) throw new Error('useApp must be used inside <AppProvider>')
  return ctx
}
