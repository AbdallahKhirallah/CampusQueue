/**
 * R3-05: reading the demo clock from the URL. Pure functions (no window), unit-tested.
 * ?time=HH:MM&day=N(&paused=1) sets the clock; an explicit time or day in the URL always wins over a
 * preset's clock and over anything else, so a test link shows exactly the time it names.
 */
export interface ClockParams {
  /** "HH:MM" (24 h) or null for the real time. */
  time: string | null
  /** 0 = Sunday … 6 = Saturday, or null for today. */
  day: number | null
  paused: boolean
  speed: number
  /** A time or day was given in the URL but could not be read. */
  invalid: boolean
}

const DAYS: Record<string, number> = {
  sun: 0, sunday: 0, dim: 0, dimanche: 0,
  mon: 1, monday: 1, lun: 1, lundi: 1,
  tue: 2, tues: 2, tuesday: 2, mar: 2, mardi: 2,
  wed: 3, wednesday: 3, mer: 3, mercredi: 3,
  thu: 4, thur: 4, thurs: 4, thursday: 4, jeu: 4, jeudi: 4,
  fri: 5, friday: 5, ven: 5, vendredi: 5,
  sat: 6, saturday: 6, sam: 6, samedi: 6,
}

const pad = (n: number) => String(n).padStart(2, '0')

/** "14:00", "14h00", "14.00", "1400", "2:00pm", "2 PM", "2pm" → "14:00"; anything else → null. */
export function parseTime(raw: string | null | undefined): string | null {
  if (raw == null) return null
  const s = raw.trim().toLowerCase().replace(/\s+/g, '')
  const m = s.match(/^(\d{1,2})(?:[:h.]?(\d{2}))?h?(am|pm)?$/)
  if (!m) return null
  let h = Number(m[1])
  const min = m[2] === undefined ? 0 : Number(m[2])
  if (min > 59) return null
  if (m[3]) {
    if (h < 1 || h > 12) return null
    h = (h % 12) + (m[3] === 'pm' ? 12 : 0)
  } else if (m[2] === undefined && !/h$/.test(s)) {
    return null // a bare "14" is ambiguous; ask for 14:00
  }
  if (h > 23) return null
  return `${pad(h)}:${pad(min)}`
}

/** "2", "tue", "Tuesday", "mardi" → 2; "7" → 0 (Sunday); anything else → null. */
export function parseDay(raw: string | null | undefined): number | null {
  if (raw == null) return null
  const s = raw.trim().toLowerCase()
  if (/^[0-7]$/.test(s)) return Number(s) % 7
  return DAYS[s] ?? null
}

/** Clock settings from the query string; the preset (if any) fills in only what the URL does not say. */
export function readClockParams(search: string, preset?: { time: string; day: number } | null): ClockParams {
  const p = new URLSearchParams(search)
  const rawTime = p.get('time')
  const rawDay = p.get('day')
  const time = parseTime(rawTime)
  const day = parseDay(rawDay)
  return {
    time: time ?? preset?.time ?? null,
    day: day ?? preset?.day ?? null,
    paused: p.get('paused') === '1' || p.get('paused') === 'true',
    speed: Math.max(1, Number(p.get('speed')) || 1),
    invalid: (rawTime !== null && time === null) || (rawDay !== null && day === null),
  }
}

/** The app clock at load: `nowMs` moved to the requested day of the current week and time. */
export function clockStartAt(nowMs: number, c: Pick<ClockParams, 'time' | 'day'>): Date {
  const d = new Date(nowMs)
  d.setSeconds(0, 0)
  if (c.time) {
    const [h, m] = c.time.split(':').map(Number)
    d.setHours(h, m, 0, 0)
  }
  if (c.day !== null) d.setDate(d.getDate() + ((c.day - d.getDay() + 7) % 7))
  return d
}
