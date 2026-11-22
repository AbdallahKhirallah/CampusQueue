import { createContext, useContext } from 'react'
import type { Campus, Service } from '../data/types'
import type { Building } from '../data/types'
import type { Evaluation, Prediction } from '../lib/estimate'
import type { Lang, makeT } from '../lib/i18n'

export type Availability =
  | { kind: 'preset'; minutes: number }
  | { kind: 'duration'; minutes: number }
  | { kind: 'until'; at: number } // class start, minutes since midnight

export interface Settings {
  lang: Lang
  defaultCampus: Campus
}

export interface AppState {
  now: Date
  settings: Settings
  saveSettings: (s: Settings) => void
  t: ReturnType<typeof makeT>['t']
  list: ReturnType<typeof makeT>['list']

  campus: Campus
  setCampus: (c: Campus) => void

  availability: Availability
  availableMinutes: number
  setAvailability: (a: Availability) => void

  from: Building | null
  to: Building | null
  setRoute: (which: 'from' | 'to', buildingId: string | null) => void

  predictions: Record<string, Prediction>
  evaluate: (s: Service) => Evaluation
  refreshing: boolean
  refresh: () => void
  reportWait: (serviceId: string, minutes: number) => void

  saved: string[]
  toggleSaved: (serviceId: string) => void

  toast: { id: number; message: string } | null
  showToast: (message: string) => void
}

export const AppContext = createContext<AppState | null>(null)

export const useApp = () => {
  const ctx = useContext(AppContext)
  if (!ctx) throw new Error('useApp must be used inside <AppProvider>')
  return ctx
}
