// Run: npm test   (Node 22.6+ runs TypeScript directly)
import { test } from 'node:test'
import assert from 'node:assert/strict'
import { SERVICES } from '../src/data/services.ts'
import { WALK_PAIRS } from '../src/data/walking.ts'
import * as C from '../src/lib/estimate.ts'

const walk = C.makeWalk(WALK_PAIRS)
const byId = (id: string) => SERVICES.find((s) => s.id === id)!
const ctx = (time: string, from: string, to: string, available: number | null, day = 2, floor = 0): C.RouteContext => ({
  available, from: { building: from, floor, campus: 'SGW' }, to, day, minutes: C.hhmm(time), walk,
})
const ev = (id: string, c: C.RouteContext) => C.evaluate(byId(id), byId(id).wait, c)
const check = (id: string, c: C.RouteContext, best: number, worst: number, status: C.FitStatus) => {
  const r = ev(id, c)
  assert.deepEqual([r.best, r.worst, r.status], [best, worst, status])
}

test('T1: Birks, Tue 1:00 PM, JMSB → CL, 30 min → 15/20 Fits', () => check('birks', ctx('13:00', 'MB', 'CL', 30), 15, 20, 'fits'))
test('T2: Tim Hortons, Tue 12:10 PM, → H, 20 min → 14/25 Uncertain', () => check('timhortons', ctx('12:10', 'MB', 'H', 20), 14, 25, 'maybe'))
test('T2: Try instead = LB Café, Fits, 11/13; Loyola Café excluded', () => {
  const c = ctx('12:10', 'MB', 'H', 20)
  const alts = C.alternatives(SERVICES, byId('timhortons'), (s) => C.evaluate(s, s.wait, c))
  assert.equal(alts[0].s.id, 'lbcafe')
  assert.deepEqual([alts[0].ev.best, alts[0].ev.worst, alts[0].ev.status], [11, 13, 'fits'])
  assert.ok(!alts.some((a) => a.s.id === 'loyolacafe'))
})
// R2-01: Try instead only lists options with a better verdict than the current one.
const altsFor = (id: string, c: C.RouteContext) => C.alternatives(SERVICES, byId(id), (s) => C.evaluate(s, s.wait, c)).map((a) => [a.s.id, a.ev.status, a.ev.worst])
test('R2-01: current Uncertain → only Fits options (T2: Tim Hortons → LB Café, GM Deli; EV Snack Bar left out)', () => {
  assert.equal(ev('timhortons', ctx('12:10', 'MB', 'H', 20)).status, 'maybe')
  assert.deepEqual(altsFor('timhortons', ctx('12:10', 'MB', 'H', 20)), [['lbcafe', 'fits', 13], ['gmdeli', 'fits', 19]])
})
test('R2-01: current Doesn’t fit → Fits first, then Uncertain (“Might fit”)', () => {
  const c = ctx('12:50', 'MB', 'H', 13)
  assert.equal(ev('timhortons', c).status, 'nofit')
  assert.deepEqual(altsFor('timhortons', c), [['lbcafe', 'fits', 13], ['gmdeli', 'maybe', 19]])
})
test('R2-01: current Fits → no Try instead', () => {
  assert.deepEqual(altsFor('lbcafe', ctx('12:10', 'MB', 'H', 20)), [])
  assert.deepEqual(altsFor('birks', ctx('13:00', 'MB', 'CL', 30)), [])
})
test('R2-01: nothing better → empty list (UI shows “No other option fits your N min.”)', () => {
  const c = ctx('12:50', 'MB', 'H', 12)
  assert.equal(ev('lbcafe', c).status, 'maybe') // others are Doesn’t fit
  assert.deepEqual(altsFor('lbcafe', c), [])
  assert.deepEqual(altsFor('health', ctx('12:00', 'MB', 'MB', 45)), []) // only health service
})
test('Extra: advisor, Tue 2:00 PM, H → H, 60 min → 40/50 Fits', () => check('advisor', ctx('14:00', 'H', 'H', 60), 40, 50, 'fits'))
test('T3: Health, Tue 12:00 PM, JMSB → JMSB, 45 min → 53/83 Doesn’t fit, no stale warning', () => {
  check('health', ctx('12:00', 'MB', 'MB', 45), 53, 83, 'nofit')
  const h = byId('health')
  assert.deepEqual([h.wait, h.estimate.source, h.estimate.updatedMinutesAgo], [[30, 60], 'AI prediction from past weeks', 12])
  assert.equal(C.staleMessage(12), null)
})
test('Team script, Tue 12:50 PM from JMSB', () => {
  check('timhortons', ctx('12:50', 'MB', 'H', 30), 14, 25, 'fits')
  check('timhortons', ctx('12:50', 'MB', 'CL', 30), 17, 28, 'fits')
  check('timhortons', ctx('12:50', 'MB', 'H', 25), 14, 25, 'fits')
  check('lbcafe', ctx('12:50', 'MB', 'H', 25), 11, 13, 'fits')
  check('timhortons', ctx('12:50', 'MB', 'CL', 25), 17, 28, 'maybe')
  check('lbcafe', ctx('12:50', 'MB', 'CL', 25), 12, 14, 'fits')
  check('health', ctx('12:50', 'MB', 'H', 30), 52, 82, 'nofit')
  check('health', ctx('12:50', 'MB', 'CL', 30), 54, 84, 'nofit')
})
test('Boundaries: Birks at 20 / 19 / 14 min', () => {
  assert.equal(ev('birks', ctx('13:00', 'MB', 'CL', 20)).status, 'fits')
  assert.equal(ev('birks', ctx('13:00', 'MB', 'CL', 19)).status, 'maybe')
  assert.equal(ev('birks', ctx('13:00', 'MB', 'CL', 14)).status, 'nofit')
})
test('Boundary: Birks Tue 4:58 PM → closed message', () => {
  const r = ev('birks', ctx('16:58', 'MB', 'CL', 30))
  assert.equal(r.status, 'nofit')
  assert.equal(r.reason, 'Closes at 5:00 PM. Next open tomorrow at 10:00 AM.')
})
test('Boundary: advisor Wednesday → closed message', () => {
  const r = ev('advisor', ctx('14:00', 'H', 'H', 60, 3))
  assert.equal(r.status, 'nofit')
  assert.equal(r.reason, 'Closed today. Next office hours: Thursday at 2:00 PM.')
})
test('Boundary: estimate 75 min old → M14; 60 → none', () => {
  assert.equal(C.staleMessage(75), 'This estimate is over an hour old (updated 75 min ago) and may be wrong.')
  assert.equal(C.staleMessage(60), null)
})
test('Floor penalty: JMSB floor 3 adds 1 min', () => {
  const r = ev('birks', ctx('13:00', 'MB', 'CL', 30, 2, 3))
  assert.deepEqual([r.walkTo, r.worst], [4, 21])
})
test('Other minutes validation (M3–M7)', () => {
  assert.deepEqual(C.validateMinutes(''), { error: 'Enter how many minutes you have, from 1 to 240.' })
  assert.deepEqual(C.validateMinutes('0'), { error: 'Enter at least 1 minute.' })
  assert.deepEqual(C.validateMinutes('-5'), { error: 'Enter at least 1 minute.' })
  assert.deepEqual(C.validateMinutes('300'), { error: 'Enter 240 minutes or less.' })
  assert.deepEqual(C.validateMinutes('abc'), { error: 'Use numbers only, for example 30.' })
  assert.deepEqual(C.validateMinutes('240'), { value: 240 })
})
test('Next class validation (M8, M9)', () => {
  assert.equal(C.validateNextClass(C.hhmm('12:30'), 'CL', C.hhmm('13:00')).time, 'That time has already passed. Enter a time after 1:00 PM.')
  assert.equal(C.validateNextClass(C.hhmm('13:30'), null, C.hhmm('13:00')).building, 'Choose the building of your next class.')
  assert.deepEqual(C.validateNextClass(C.hhmm('13:30'), 'CL', C.hhmm('13:00')), {})
})
test('Loyola Café from SGW → no verdict (M28)', () => {
  const r = ev('loyolacafe', ctx('13:00', 'MB', 'CL', 30))
  assert.deepEqual([r.otherCampus, r.status], [true, null])
})
test('No time set → estimates but no verdict (M1)', () => {
  const r = ev('birks', ctx('13:00', 'MB', 'CL', null))
  assert.deepEqual([r.worst, r.status], [20, null])
})
test('R1-09: advisor gets a verdict with To = CL (EV ↔ CL = 4 min)', () => {
  check('advisor', ctx('14:00', 'MB', 'CL', 60), 42, 52, 'fits')
  const team = ev('advisor', ctx('12:50', 'MB', 'CL', 30)) // team session: arrives before 2:00 PM opening
  assert.deepEqual([team.noRoute, team.closed, team.status], [false, true, 'nofit'])
})
test('A missing walking time → no verdict, no guess', () => {
  const r = C.evaluate(byId('advisor'), byId('advisor').wait, { ...ctx('14:00', 'MB', 'CL', 60), walk: C.makeWalk([]) })
  assert.deepEqual([r.noRoute, r.status], [true, null])
})
test('Drift stays inside the original range', () => {
  for (let k = 0; k < 6; k++) {
    const [a, b] = C.drift([6, 17], k)
    assert.ok(a >= 6 && b <= 17 && a <= b)
  }
})
test('formatTime', () => {
  assert.equal(C.formatTime(780), '1:00 PM')
  assert.equal(C.formatTime(0), '12:00 AM')
})

// ---- Version 2 ----
import { PRESETS } from '../src/lib/presets.ts'

/** Values a participant sees for a preset after `k` refreshes (what AppProvider computes). */
const presetSnapshot = (key: string, k: number, testSession: boolean) => {
  const p = PRESETS[key]
  const c: C.RouteContext = { available: p.available, from: { building: p.from, floor: p.fromFloor, campus: 'SGW' }, to: p.to, day: p.day, minutes: C.hhmm(p.time), walk }
  return SERVICES.map((s) => {
    const r = C.evaluate(s, C.refreshedWait(s.wait, k, testSession), c)
    return [s.id, r.best, r.worst, r.status, r.reason]
  })
}

test('R1-04: loading the test preset twice gives identical values (and refreshes do not change them)', () => {
  for (const key of ['TEAM', 'T1', 'T2', 'T3']) {
    const first = presetSnapshot(key, 0, true)
    assert.deepEqual(presetSnapshot(key, 0, true), first, `${key}: second load`)
    for (let k = 1; k <= 6; k++) assert.deepEqual(presetSnapshot(key, k, true), first, `${key}: refresh ${k}`)
  }
})
test('R1-04: drift only with the live clock, and it stays inside the sample range', () => {
  assert.deepEqual(C.refreshedWait([6, 17], 1, true), [6, 17])
  assert.notDeepEqual(C.refreshedWait([6, 17], 1, false), [6, 17])
})
test('R1-03: a typed 1:15 at 12:50 PM means 1:15 PM (25 min); 13:15 and future AM times unchanged', () => {
  const now = C.hhmm('12:50')
  assert.equal(C.resolveClassStart(1, 15, now) - now, 25)
  assert.equal(C.resolveClassStart(13, 15, now), C.hhmm('13:15'))
  assert.equal(C.resolveClassStart(9, 0, C.hhmm('08:00')), C.hhmm('09:00'))
  assert.equal(C.resolveClassStart(12, 30, now), C.hhmm('12:30')) // noon is not shifted → "already passed" (M8)
})
test('R1-08: calculated messages in French', () => {
  const fr = (id: string, c: C.RouteContext) => C.evaluate(byId(id), byId(id).wait, { ...c, lang: 'fr' })
  assert.equal(fr('birks', ctx('13:00', 'MB', 'CL', 30)).reason, 'Même dans le pire cas, cela prend 20 min. Vous avez 30 min.')
  assert.equal(fr('advisor', ctx('14:00', 'H', 'H', 60, 3)).reason, 'Fermé aujourd’hui. Prochaines heures de bureau : jeudi à 14 h.')
  assert.deepEqual(C.validateMinutes('abc', 'fr'), { error: 'Utilisez seulement des chiffres, par exemple 30.' })
  assert.equal(C.validateNextClass(C.hhmm('12:30'), 'CL', C.hhmm('13:00'), 'fr').time, 'Cette heure est déjà passée. Entrez une heure après 13 h.')
  assert.equal(C.staleMessage(75, 'fr'), 'Cette estimation date de plus d’une heure (mise à jour il y a 75 min) et peut être inexacte.')
})
test('R2-02: every service has recent sample reports, newest first, inside its sample wait range', () => {
  for (const s of SERVICES) {
    assert.ok(s.sampleReports.length >= 3, s.id)
    const ages = s.sampleReports.map((r) => r.minutesAgo)
    assert.deepEqual(ages, [...ages].sort((a, b) => a - b), `${s.id} newest first`)
    for (const r of s.sampleReports) assert.ok(r.wait >= s.wait[0] && r.wait <= s.wait[1], `${s.id} report ${r.wait} in ${s.wait}`)
  }
})

// ---- Version 4 ----
test('R3-01: Health Services from the Hall Building ground floor, 60 min → 51/81 Uncertain, threshold X = 39', () => {
  const r = ev('health', ctx('14:00', 'H', 'H', 60))
  assert.deepEqual([r.best, r.worst, r.status], [51, 81, 'maybe'])
  assert.equal(C.waitThreshold(r), 39) // 60 − 3 walk − 15 service − 3 walk to class
})
test('R3-01: Scenario B, class at 2:20 (20 min): Tim Hortons 10/21 Uncertain, threshold 16 (same building: 20 − 4 service); LB Café 11/13 Fits', () => {
  const r = ev('timhortons', ctx('14:00', 'H', 'H', 20))
  assert.deepEqual([r.best, r.worst, r.status, C.waitThreshold(r)], [10, 21, 'maybe', 16])
  check('lbcafe', ctx('14:00', 'H', 'H', 20), 11, 13, 'fits')
})
test('R3-01: the threshold is the longest wait that still fits (derived from the same numbers as the verdict)', () => {
  const s = byId('health'), c = ctx('14:00', 'H', 'H', 60)
  const x = C.waitThreshold(ev('health', c))!
  assert.equal(C.evaluate(s, [x, x], c).status, 'fits')
  assert.notEqual(C.evaluate(s, [x + 1, x + 1], c).status, 'fits')
  assert.equal(C.waitThreshold(ev('health', ctx('14:00', 'H', 'H', null))), null)
})
test('R3-02: the worst-case sum equals the worst case for every service, route, floor and time', () => {
  let n = 0
  for (const s of SERVICES.filter((x) => x.campus === 'SGW'))
    for (const [from, to] of [['MB', 'CL'], ['H', 'H'], ['EV', 'LB'], ['MB', null], ['GM', 'EV']] as const)
      for (const floor of [0, 3])
        for (const a of [null, 15, 30, 60]) {
          const r = C.evaluate(s, s.wait, { ...ctx('13:00', from, to as string, a, 2, floor), to })
          if (r.noRoute) continue
          const w = C.worstSum(r)
          assert.equal(w.total, r.worst, `${s.id} ${from}→${to}`)
          assert.equal(w.parts.wait, r.wait[1])
          n++
        }
  assert.ok(n > 100)
})
test('R3-02: Health from the Hall Building, 60 min: 3 walk + 60 wait + 15 service + 3 walk to class = 81', () => {
  const w = C.worstSum(ev('health', ctx('14:00', 'H', 'H', 60)))
  assert.deepEqual(w, { parts: { walk: 3, wait: 60, service: 15, walkBack: 3 }, exact: 81, total: 81 })
  assert.equal(C.worstSum(ev('timhortons', ctx('14:00', 'EV', 'H', 20))).parts.walk, 2.5)
})
