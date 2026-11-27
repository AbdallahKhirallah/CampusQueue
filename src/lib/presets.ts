/** Demo scenarios from the team's input package (spec Section 4, "Demo clock"). Load with ?preset=T1 (add &paused=1 for testing). */
export interface Preset {
  label: string
  day: number // 0 = Sunday
  time: string // HH:MM
  from: string
  fromFloor: number
  to: string
  available: number | null
  ages?: Record<string, number>
}

export const PRESETS: Record<string, Preset> = {
  T1: { label: 'T1 · Tue 1:00 PM · To CL · no time set', day: 2, time: '13:00', from: 'MB', fromFloor: 0, to: 'CL', available: null },
  T2: { label: 'T2 · Tue 12:10 PM · To H · 20 min', day: 2, time: '12:10', from: 'MB', fromFloor: 0, to: 'H', available: 20 },
  T3: { label: 'T3 · Tue 12:00 PM · To JMSB · 45 min', day: 2, time: '12:00', from: 'MB', fromFloor: 0, to: 'MB', available: 45 },
  TEAM: { label: 'Team session · Tue 12:50 PM · To CL · no time set', day: 2, time: '12:50', from: 'MB', fromFloor: 0, to: 'CL', available: null },
  B20: { label: 'Boundary · Birks, 20 min → Fits', day: 2, time: '13:00', from: 'MB', fromFloor: 0, to: 'CL', available: 20 },
  B19: { label: 'Boundary · Birks, 19 min → Uncertain', day: 2, time: '13:00', from: 'MB', fromFloor: 0, to: 'CL', available: 19 },
  B14: { label: 'Boundary · Birks, 14 min → Doesn’t fit', day: 2, time: '13:00', from: 'MB', fromFloor: 0, to: 'CL', available: 14 },
  BCLOSE: { label: 'Boundary · Tue 4:58 PM · Birks closing', day: 2, time: '16:58', from: 'MB', fromFloor: 0, to: 'CL', available: 30 },
  ADV: { label: 'Boundary · Wed 2:00 PM · advisor closed', day: 3, time: '14:00', from: 'H', fromFloor: 0, to: 'H', available: 60 },
  ADVOK: { label: 'Extra · Tue 2:00 PM · advisor, 60 min', day: 2, time: '14:00', from: 'H', fromFloor: 0, to: 'H', available: 60 },
  STALE: { label: 'Boundary · Tim Hortons estimate 75 min old', day: 2, time: '12:10', from: 'MB', fromFloor: 0, to: 'H', available: 20, ages: { timhortons: 75 } },
}

const params = typeof window === 'undefined' ? new URLSearchParams() : new URLSearchParams(window.location.search)
const key = (params.get('preset') ?? '').toUpperCase()
export const ACTIVE_PRESET: Preset | null = PRESETS[key] ?? null
export const ACTIVE_PRESET_KEY: string | null = ACTIVE_PRESET ? key : null
