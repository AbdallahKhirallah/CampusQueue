// CampusQueue calculation module (pure, no DOM). Every number on every screen comes from here.
// Rules: 01_SPEC.md section 5.

export const DAY_KEYS = ['sun', 'mon', 'tue', 'wed', 'thu', 'fri', 'sat']
export const DAY_NAMES = ['Sunday', 'Monday', 'Tuesday', 'Wednesday', 'Thursday', 'Friday', 'Saturday']
export const MAX_MINUTES = 240

export const VERDICT = { FITS: 'Fits', UNCERTAIN: 'Uncertain', NO: "Doesn't fit" }

/** "13:05" -> 785 */
export function toMinutes(hhmm) {
  const m = /^(\d{1,2}):(\d{2})$/.exec(String(hhmm).trim())
  if (!m) return null
  const h = Number(m[1]), mi = Number(m[2])
  if (h > 23 || mi > 59) return null
  return h * 60 + mi
}

/** 785 -> "1:05 PM" */
export function formatTime(minutes) {
  const total = Math.floor(minutes) % 1440
  const h24 = Math.floor(total / 60), mi = total % 60
  const h12 = h24 % 12 === 0 ? 12 : h24 % 12
  return `${h12}:${String(mi).padStart(2, '0')} ${h24 < 12 ? 'AM' : 'PM'}`
}

/** Build a symmetric walking-time lookup from walking_times.json pairs. */
export function makeWalk(pairs) {
  const map = new Map()
  for (const [a, b, min] of pairs) {
    map.set(`${a}|${b}`, min)
    map.set(`${b}|${a}`, min)
  }
  return (a, b) => {
    if (a === b) return 0
    const v = map.get(`${a}|${b}`)
    return v === undefined ? null : v
  }
}

/** Parse the From field: "JMSB, floor 3", "JMSB floor 0", "JMSB · ground floor", "jmsb". */
export function parseFrom(text, buildingCodes) {
  if (!text || !String(text).trim()) return null
  const s = String(text).trim()
  const code = buildingCodes
    .slice()
    .sort((a, b) => b.length - a.length)
    .find((c) => new RegExp(`^${c}\\b`, 'i').test(s))
  if (!code) return null
  let floor = 0
  const f = /floor\s*(\d+)/i.exec(s)
  if (f) floor = Number(f[1])
  return { building: code, floor }
}

/** Total minutes shown to users are rounded up. */
export const roundUp = (x) => Math.ceil(x - 1e-9)

function nextOpening(service, day) {
  for (let i = 1; i <= 7; i++) {
    const d = (day + i) % 7
    const h = service.hours[DAY_KEYS[d]]
    if (h) return { day: d, offset: i, open: toMinutes(h[0]) }
  }
  return null
}

function nextText(service, day) {
  const n = nextOpening(service, day)
  if (!n) return ''
  const time = formatTime(n.open)
  if (service.category === 'Advising') return `Next office hours: ${DAY_NAMES[n.day]} at ${time}.`
  return n.offset === 1 ? `Next open tomorrow at ${time}.` : `Next open ${DAY_NAMES[n.day]} at ${time}.`
}

/** Open/closed state at a given moment (used for the list and the result header). */
export function openState(service, day, minutes) {
  const h = service.hours[DAY_KEYS[day]]
  if (!h) return { open: false, label: 'Closed today' }
  const o = toMinutes(h[0]), c = toMinutes(h[1])
  if (minutes < o) return { open: false, label: `Closed · opens ${formatTime(o)}` }
  if (minutes >= c) return { open: false, label: 'Closed' }
  return { open: true, label: 'Open', until: c }
}

/** Closed rule at arrival (spec section 5). Returns the closed message or null. */
export function closedAtArrival(service, day, arrival) {
  const h = service.hours[DAY_KEYS[day]]
  if (!h) return `Closed today. ${nextText(service, day)}`
  const o = toMinutes(h[0]), c = toMinutes(h[1])
  if (arrival < o) return `Opens at ${formatTime(o)}. You would arrive before it opens.`
  if (arrival >= c) return `Closes at ${formatTime(c)}. ${nextText(service, day)}`
  return null
}

/**
 * Evaluate one service.
 * ctx: { from: {building, floor}, to: building code, available: number|null,
 *        day: 0-6, minutes: minutes since midnight, campus: 'SGW'|'LOY', walk: fn }
 * service.wait may be overridden by the caller (simulated drift).
 */
export function evaluate(service, ctx) {
  if (ctx.campus && service.campus !== ctx.campus) {
    return { otherCampus: true, verdict: null }
  }
  if (!ctx.from) return { noFrom: true, verdict: null }
  const floorPenalty = ctx.from.floor !== 0 ? 1 : 0
  const walkThere = ctx.walk(ctx.from.building, service.building) + floorPenalty
  const walkToNext = ctx.walk(service.building, ctx.to)
  if (walkThere === null || Number.isNaN(walkThere) || walkToNext === null) return { noRoute: true, verdict: null }

  const bestRaw = walkThere + service.wait.min + service.service.min + walkToNext
  const worstRaw = walkThere + service.wait.max + service.service.max + walkToNext
  const best = roundUp(bestRaw)
  const worst = roundUp(worstRaw)
  const arrival = ctx.minutes + walkThere
  const closedMessage = closedAtArrival(service, ctx.day, arrival)
  const available = ctx.available

  let verdict = null
  let reason = null
  if (closedMessage) {
    verdict = VERDICT.NO
    reason = closedMessage
  } else if (available !== null && available !== undefined) {
    if (worst <= available) {
      verdict = VERDICT.FITS
      reason = `Even in the worst case this takes ${worst} min. You have ${available}.`
    } else if (best <= available) {
      verdict = VERDICT.UNCERTAIN
      reason = `Fits only if the wait is short. Worst case ${worst} of ${available} min.`
    } else {
      verdict = VERDICT.NO
      reason = `Even the best case takes ${best} min. You have ${available}.`
    }
  }
  return {
    walkThere, walkToNext, floorPenalty,
    waitMin: service.wait.min, waitMax: service.wait.max,
    svcMin: service.service.min, svcMax: service.service.max,
    best, worst, arrival, closed: Boolean(closedMessage), closedMessage,
    verdict, reason, available: available ?? null,
  }
}

/** "Try instead": same category + campus, open, not current; Fits first then Uncertain, by worst case. */
export function alternatives(services, current, ctx, override = (s) => s) {
  const rank = { [VERDICT.FITS]: 0, [VERDICT.UNCERTAIN]: 1 }
  return services
    .filter((s) => s.id !== current.id && s.category === current.category && s.campus === current.campus)
    .map((s) => ({ service: s, r: evaluate(override(s), ctx) }))
    .filter(({ r }) => !r.closed && (r.verdict === VERDICT.FITS || r.verdict === VERDICT.UNCERTAIN))
    .sort((a, b) => rank[a.r.verdict] - rank[b.r.verdict] || a.r.worst - b.r.worst)
}

/** Validation for the "Other" minutes field (spec section 6, M3–M7). */
export function validateMinutes(raw) {
  const s = raw === null || raw === undefined ? '' : String(raw).trim()
  if (s === '') return { error: 'Enter how many minutes you have, from 1 to 240.' }
  if (!/^-?\d+$/.test(s)) return { error: 'Use numbers only, for example 30.' }
  const n = Number(s)
  if (n < 1) return { error: 'Enter at least 1 minute.' }
  if (n > MAX_MINUTES) return { error: 'Enter 240 minutes or less.' }
  return { value: n }
}

/** Validation for the next-class sheet (M8, M9). Returns { errors, available }. */
export function validateNextClass({ time, building, now }) {
  const errors = {}
  const start = toMinutes(time || '')
  if (start === null) errors.time = 'Enter the start time of your next class, for example 1:30 PM.'
  else if (start <= Math.floor(now)) errors.time = `That time has already passed. Enter a time after ${formatTime(now)}.`
  else if (start - Math.floor(now) > MAX_MINUTES) errors.time = 'Enter a class that starts within the next 4 hours.'
  if (!building) errors.building = 'Choose the building of your next class.'
  if (Object.keys(errors).length) return { errors }
  return { errors: null, start, available: start - Math.floor(now) }
}

/** Old-estimate warning (M14). Only when it is really true. */
export function staleMessage(updatedMinutesAgo) {
  const n = Math.floor(updatedMinutesAgo)
  return n > 60 ? `This estimate is over an hour old (updated ${n} min ago) and may be wrong.` : null
}

/** Simulated drift on refresh: stays within the original range. Cycle k = 0,1,2,... */
export function drift(baseWait, k) {
  const span = baseWait.max - baseWait.min
  if (span < 2) return { ...baseWait }
  const step = k % 3
  if (step === 1) return { min: baseWait.min, max: baseWait.max - 1 }
  if (step === 2) return { min: baseWait.min + 1, max: baseWait.max }
  return { ...baseWait }
}

/** Format a component that may be .5 */
export const fmtMin = (x) => (Number.isInteger(x) ? String(x) : x.toFixed(1))
