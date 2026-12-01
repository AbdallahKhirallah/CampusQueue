// R3-05: the demo clock from the URL. Run: npm test
import { test } from 'node:test'
import assert from 'node:assert/strict'
import { clockStartAt, parseDay, parseTime, readClockParams } from '../src/lib/clock.ts'
import { PRESETS } from '../src/lib/presets.ts'

// A fixed "real" time: Saturday November 28, 2026, 12:50 (as if the tester opened the link at 12:50).
const REAL = new Date(2026, 10, 28, 12, 50, 30).getTime()

test('R3-05: ?time=14:00&day=2&paused=1 gives Tuesday 2:00 PM, paused', () => {
  const c = readClockParams('?time=14:00&day=2&paused=1')
  assert.deepEqual(c, { time: '14:00', day: 2, paused: true, speed: 1, invalid: false })
  const d = clockStartAt(REAL, c)
  assert.deepEqual([d.getDay(), d.getHours(), d.getMinutes(), d.getSeconds()], [2, 14, 0, 0])
})
test('R3-05: an explicit time in the URL wins over a preset clock; the preset fills in the rest', () => {
  const c = readClockParams('?preset=TEAM&time=14:00&day=2&paused=1', PRESETS.TEAM)
  assert.equal(c.time, '14:00')
  assert.equal(readClockParams('?preset=TEAM&time=14:00', PRESETS.TEAM).day, 2)
  assert.equal(readClockParams('?preset=TEAM&paused=1', PRESETS.TEAM).time, '12:50')
})
test('R3-05: every preset still loads its own clock', () => {
  for (const [k, p] of Object.entries(PRESETS)) {
    const d = clockStartAt(REAL, readClockParams(`?preset=${k}&paused=1`, p))
    assert.equal(`${d.getDay()} ${String(d.getHours()).padStart(2, '0')}:${String(d.getMinutes()).padStart(2, '0')}`, `${p.day} ${p.time}`, k)
  }
})
test('R3-05: common ways of writing the time and day are read; unreadable ones are flagged', () => {
  for (const [raw, want] of [['14:00', '14:00'], ['14h00', '14:00'], ['14.00', '14:00'], ['1400', '14:00'], ['2:00pm', '14:00'], ['2 PM', '14:00'], ['2pm', '14:00'], ['14h', '14:00'], ['12:50', '12:50'], ['9:05', '09:05'], ['12am', '00:00']] as const)
    assert.equal(parseTime(raw), want, raw)
  for (const raw of ['14', '25:00', '14:75', 'abc', '13pm', ''])
    assert.equal(parseTime(raw), null, raw)
  assert.deepEqual([parseDay('2'), parseDay('Tue'), parseDay('tuesday'), parseDay('mardi'), parseDay('7'), parseDay('x')], [2, 2, 2, 2, 0, null])
  assert.equal(readClockParams('?time=abc&day=2').invalid, true)
  assert.equal(readClockParams('?time=14:00&day=2').invalid, false)
})
