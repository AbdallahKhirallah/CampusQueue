// Run: node --test
import { test } from 'node:test'
import assert from 'node:assert/strict'
import { readFileSync } from 'node:fs'
import { fileURLToPath } from 'node:url'
import path from 'node:path'
import * as C from '../src/calc.js'

const dir = path.join(path.dirname(fileURLToPath(import.meta.url)), '..', 'data')
const load = (f) => JSON.parse(readFileSync(path.join(dir, f), 'utf8'))
const services = load('services.json')
const buildings = load('buildings.json').map((b) => b.code)
const walk = C.makeWalk(load('walking_times.json').pairs)
const scenarios = load('scenarios_expected_results.json')
const boundary = load('boundary_cases.json')
const byId = (id) => services.find((s) => s.id === id)

function parseNow(s) {
  const [d, t] = s.split(' ')
  return { day: C.DAY_KEYS.indexOf(d.toLowerCase()), minutes: C.toMinutes(t) }
}
const toCode = (s) => s.split(' ')[0]

for (const sc of scenarios) {
  test(`scenario ${sc.task}: ${sc.service} -> ${sc.verdict} (${sc.best}/${sc.worst})`, () => {
    const now = parseNow(sc.now)
    const r = C.evaluate(byId(sc.service), {
      ...now, campus: 'SGW', walk, available: sc.available,
      from: C.parseFrom(sc.from, buildings), to: toCode(sc.to),
    })
    assert.equal(r.best, sc.best)
    assert.equal(r.worst, sc.worst)
    assert.equal(r.verdict, sc.verdict)
  })
}

test('T2: Try instead lists LB Café first with Fits (worst 13)', () => {
  const ctx = { day: 2, minutes: C.toMinutes('12:10'), campus: 'SGW', walk, available: 20, from: { building: 'JMSB', floor: 0 }, to: 'H' }
  const alts = C.alternatives(services, byId('timhortons'), ctx)
  assert.equal(alts[0].service.id, 'lbcafe')
  assert.equal(alts[0].r.verdict, 'Fits')
  assert.equal(alts[0].r.worst, 13)
  assert.ok(!alts.some((a) => a.service.id === 'loyolacafe'), 'other campus excluded')
})

test('T3: Health estimate fields', () => {
  const h = byId('health')
  assert.deepEqual(h.wait, { min: 30, max: 60 })
  assert.equal(h.estimate.source, 'AI prediction from past weeks')
  assert.equal(h.estimate.updatedMinutesAgo, 12)
  assert.equal(C.staleMessage(h.estimate.updatedMinutesAgo), null, 'no stale warning at 12 min')
})

const T1 = { day: 2, minutes: C.toMinutes('13:00'), campus: 'SGW', walk, from: { building: 'JMSB', floor: 0 }, to: 'CL' }
for (const b of boundary.filter((x) => x.available !== undefined)) {
  test(`boundary: ${b.case} -> ${b.verdict}`, () => {
    assert.equal(C.evaluate(byId('birks'), { ...T1, available: b.available }).verdict, b.verdict)
  })
}

test('boundary: Birks at Tue 16:58 -> closed message', () => {
  const b = boundary.find((x) => x.case.startsWith('Birks at'))
  const r = C.evaluate(byId('birks'), { ...T1, ...parseNow(b.now), available: 30 })
  assert.equal(r.verdict, b.verdict)
  assert.equal(r.closedMessage, b.message)
})

test('boundary: Advisor on Wednesday -> closed message', () => {
  const b = boundary.find((x) => x.case.startsWith('Advisor'))
  const r = C.evaluate(byId('advisor'), { ...parseNow(b.now), campus: 'SGW', walk, available: 60, from: { building: 'H', floor: 0 }, to: 'H' })
  assert.equal(r.verdict, b.verdict)
  assert.equal(r.closedMessage, b.message)
})

test('boundary: estimate 75 min old -> M14', () => {
  const b = boundary.find((x) => x.override)
  assert.equal(C.staleMessage(75), b.message)
  assert.equal(C.staleMessage(60), null)
})

test('floor penalty: From floor 3 adds 1 min', () => {
  const r = C.evaluate(byId('birks'), { ...T1, available: 30, from: { building: 'JMSB', floor: 3 } })
  assert.equal(r.walkThere, 4)
  assert.equal(r.worst, 21)
})

test('Other minutes validation (M3–M7)', () => {
  assert.equal(C.validateMinutes('').error, 'Enter how many minutes you have, from 1 to 240.')
  assert.equal(C.validateMinutes('0').error, 'Enter at least 1 minute.')
  assert.equal(C.validateMinutes('-5').error, 'Enter at least 1 minute.')
  assert.equal(C.validateMinutes('300').error, 'Enter 240 minutes or less.')
  assert.equal(C.validateMinutes('abc').error, 'Use numbers only, for example 30.')
  assert.equal(C.validateMinutes('240').value, 240)
  assert.equal(C.validateMinutes(' 30 ').value, 30)
})

test('Next class validation (M8, M9)', () => {
  const now = C.toMinutes('13:00')
  assert.equal(C.validateNextClass({ time: '12:30', building: 'CL', now }).errors.time, 'That time has already passed. Enter a time after 1:00 PM.')
  assert.equal(C.validateNextClass({ time: '13:30', building: '', now }).errors.building, 'Choose the building of your next class.')
  const ok = C.validateNextClass({ time: '13:30', building: 'CL', now })
  assert.equal(ok.errors, null)
  assert.equal(ok.available, 30)
})

test('parseFrom', () => {
  assert.deepEqual(C.parseFrom('JMSB, floor 3', buildings), { building: 'JMSB', floor: 3 })
  assert.deepEqual(C.parseFrom('h, floor 0', buildings), { building: 'H', floor: 0 })
  assert.equal(C.parseFrom('', buildings), null)
  assert.equal(C.parseFrom('Library', buildings), null)
})

test('Loyola service on SGW campus -> no verdict (M28 shown by UI)', () => {
  const r = C.evaluate(byId('loyolacafe'), { ...T1, available: 30 })
  assert.equal(r.otherCampus, true)
  assert.equal(r.verdict, null)
})

test('No time set -> estimates without verdict (M1)', () => {
  const r = C.evaluate(byId('birks'), { ...T1, available: null })
  assert.equal(r.worst, 20)
  assert.equal(r.verdict, null)
})

test('drift stays within the original range', () => {
  for (let k = 0; k < 6; k++) {
    const d = C.drift({ min: 6, max: 17 }, k)
    assert.ok(d.min >= 6 && d.max <= 17 && d.min <= d.max)
  }
})

test('formatTime', () => {
  assert.equal(C.formatTime(780), '1:00 PM')
  assert.equal(C.formatTime(0), '12:00 AM')
  assert.equal(C.formatTime(725), '12:05 PM')
})

test('Missing walking time (EV–CL not in sample data) -> no verdict, not a guess', () => {
  const r = C.evaluate(byId('advisor'), { ...T1, available: 60 })
  assert.equal(r.noRoute, true)
  assert.equal(r.verdict, null)
})
