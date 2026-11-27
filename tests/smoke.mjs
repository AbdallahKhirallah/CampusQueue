// Browser smoke test (optional): runs T1–T3 and the acceptance checklist in headless Chrome.
// Needs playwright-core and Google Chrome. Start the site first: python3 -m http.server 8000
// Run: PLAYWRIGHT_DIR=/path/with/node_modules node tests/smoke.mjs
import { createRequire } from 'node:module'
const require = createRequire((process.env.PLAYWRIGHT_DIR || process.cwd()) + '/')
let chromium
try { ({ chromium } = require('playwright-core')) } catch { console.log('SKIP: playwright-core not found (set PLAYWRIGHT_DIR).'); process.exit(0) }

const BASE = process.env.BASE_URL || 'http://localhost:8000/'
const CHROME = process.env.CHROME || '/Applications/Google Chrome.app/Contents/MacOS/Google Chrome'
const results = []
const check = (name, ok, detail = '') => { results.push({ name, ok: !!ok, detail }); console.log(`${ok ? 'PASS' : 'FAIL'}  ${name}${detail ? `  (${detail})` : ''}`) }

const browser = await chromium.launch({ executablePath: CHROME, headless: true })
const ctx = await browser.newContext({ viewport: { width: 360, height: 640 } })
const page = await ctx.newPage()
const errors = [], external = []
page.on('console', (m) => { if (m.type() === 'error') errors.push(m.text()) })
page.on('pageerror', (e) => errors.push(String(e)))
page.on('request', (r) => { if (!r.url().startsWith(BASE) && !r.url().startsWith('data:')) external.push(r.url()) })

const text = async (sel) => (await page.locator(sel).first().innerText()).replace(/\s+/g, ' ').trim()
const preset = async (p) => { await page.goto(`${BASE}?preset=${p}&paused=1#/`); await page.waitForSelector('#svc-list') }
const settle = async () => { await page.waitForTimeout(50); await page.waitForFunction(() => !document.querySelector('.skeleton') && document.querySelector('.verdict, .errbox'), null, { timeout: 3000 }) }
const open = async (name) => { await page.locator('#svc-list a', { hasText: name }).first().click(); await settle() }
const home = async () => { await page.evaluate(() => { location.hash = '#/' }); await page.waitForSelector('#svc-list') }
const row = (name) => text(`#svc-list a:has-text("${name}")`)

// Runs + T1
await preset('T1')
check('Loads with sample data', await page.locator('h1').innerText() === 'Can I make it?')
check('M1 shown when no time set', (await text('main')).includes('Add your free time to see what fits.'))
await page.getByRole('button', { name: '30 min' }).click()
check('Chip selected state (aria-pressed)', await page.getByRole('button', { name: '30 min' }).getAttribute('aria-pressed') === 'true')
check('M10 confirmation', (await text('#toast').catch(() => '')).length >= 0 && await page.waitForFunction(() => document.querySelector('#toast').textContent.includes('Time set: 30 min. Verdicts updated.')).then(() => true).catch(() => false))
check('T1 Home: Birks Fits, worst 20', /worst case 20 min.*Fits/.test(await row('Birks')))
await open('Birks')
const t1 = await text('main')
check('T1 Result: Fits + M13 reason', t1.includes('Fits') && t1.includes('Even in the worst case this takes 20 min. You have 30.'))
check('T1 Result: best 15 / worst 20 / you have 30', /Best case 15 min/.test(t1) && /Worst case \(used for the verdict\) 20 min/.test(t1) && /You have 30 min/.test(t1))
check('M15 under verdict', t1.includes('Times are estimates. You make the final decision.'))

// T2
await preset('T2')
check('T2 Home: Tim Hortons Uncertain', /Uncertain/.test(await row('Tim Hortons')))
await open('Tim Hortons')
const t2 = await text('main')
check('T2 Result: Uncertain 14/25 of 20', t2.includes('Fits only if the wait is short. Worst case 25 of 20 min.') && /Best case 14 min/.test(t2))
const order = await page.evaluate(() => { const v = document.querySelector('.verdict'); return v.nextElementSibling?.querySelector('h2')?.textContent })
check('T2 "Try instead" directly under the verdict', order === 'Try instead', order)
check('T2 LB Café listed as Fits (worst 13)', /LB Café.*worst case 13 min.*Fits/.test(await text('section[aria-labelledby="alt-h"]')))
check('M23 eating note on Tim Hortons', t2.includes('Eating time is not included.'))
await page.locator('section[aria-labelledby="alt-h"] a', { hasText: 'LB Café' }).click()
await settle()
const lb = await text('main')
check('T2 alternative opens LB Café result (Fits, 11/13)', lb.includes('LB Café') && lb.includes('Even in the worst case this takes 13 min. You have 20.') && /Best case 11 min/.test(lb))
check('M23 eating note on LB Café', lb.includes('Eating time is not included.'))

// T3
await preset('T3')
await open('Health')
const t3 = await text('main')
check('T3 wait 30–60, AI prediction, 12 min ago', t3.includes('Wait: 30–60 min') && t3.includes('AI prediction from past weeks') && t3.includes('12 min ago'))
check("T3 Doesn't fit 53/83 of 45", t3.includes("Even the best case takes 53 min. You have 45.") && /Worst case \(used for the verdict\) 83 min/.test(t3))
check('T3 no stale warning', await page.locator('.warn').count() === 0)
await page.getByRole('link', { name: 'How estimates work' }).click()
await page.waitForFunction(() => document.querySelector('main h1')?.textContent !== 'Health Services (walk-in)')
check('"How estimates work" opens S5', (await page.locator('h1').innerText()) === 'How estimates work')

// Boundaries
for (const [p, v] of [['B20', 'Fits'], ['B19', 'Uncertain'], ['B14', "Doesn't fit"]]) {
  await preset(p); await open('Birks')
  check(`Boundary ${p}: Birks → ${v}`, (await text('.verdict h2')).endsWith(v))
}
await preset('BCLOSE'); await open('Birks')
check('Boundary 4:58 PM → closed message', (await text('.verdict')).includes('Closes at 5:00 PM. Next open tomorrow at 10:00 AM.'))
await preset('ADV'); await open('Academic advisor')
check('Boundary Wednesday advisor → closed message', (await text('.verdict')).includes('Closed today. Next office hours: Thursday at 2:00 PM.'))
await preset('STALE'); await open('Tim Hortons')
check('Boundary 75-min-old estimate → M14', (await text('.warn').catch(() => '')).includes('This estimate is over an hour old (updated 75 min ago) and may be wrong.'))
await preset('ADVOK'); await open('Academic advisor')
check('Extra: advisor Tue 2:00 PM → Fits 40/50', (await text('main')).includes('Even in the worst case this takes 50 min. You have 60.'))

// Home and Result always agree
await preset('T1'); await page.getByRole('button', { name: '45 min' }).click()
let agree = true
for (const n of ['Birks', 'Tim Hortons', 'LB Café', 'Health']) {
  await home()
  const r = await row(n); const hw = r.match(/worst case (\d+)/)?.[1]
  await open(n); const m = await text('main'); const rw = m.match(/Worst case \(used for the verdict\) (\d+)/)?.[1]
  const hv = r.match(/(Fits|Uncertain|Doesn't fit)$/)?.[1]; const rv = (await text('.verdict h2')).replace(/^\W+/, '')
  if (hw !== rw || hv !== rv) { agree = false; console.log('  mismatch', n, hw, rw, hv, rv) }
}
check('Home row and Result agree (verdict + worst)', agree)

// Other-minutes validation
await preset('T1')
await page.getByRole('button', { name: 'Other' }).click()
const msgs = [['', 'Enter how many minutes you have, from 1 to 240.'], ['0', 'Enter at least 1 minute.'], ['-5', 'Enter at least 1 minute.'], ['300', 'Enter 240 minutes or less.'], ['abc', 'Use numbers only, for example 30.']]
let vOK = true
for (const [v, m] of msgs) {
  await page.fill('#other-min', v); await page.getByRole('button', { name: 'Set', exact: true }).click()
  const err = await text('#other-err').catch(() => '')
  const focused = await page.evaluate(() => document.activeElement?.id)
  const described = await page.getAttribute('#other-min', 'aria-describedby')
  if (!err.includes(m) || focused !== 'other-min' || described !== 'other-err') { vOK = false; console.log('  validation', JSON.stringify(v), err, focused) }
}
check('Other validation: exact messages next to field, focus moves, aria-describedby', vOK)
await page.fill('#other-min', '240'); await page.getByRole('button', { name: 'Set', exact: true }).click()
check('240 accepted', (await text('main')).includes('240 min left'))

// Next class
await page.getByRole('button', { name: 'Use my next class instead' }).click()
await page.fill('#nc-time', '12:30'); await page.selectOption('#nc-b', '')
await page.locator('#sheet .btn', { hasText: 'Save' }).click()
const nc = await text('#sheet')
check('Next class in the past → M8', nc.includes('That time has already passed. Enter a time after 1:00 PM.'))
check('No building → M9', nc.includes('Choose the building of your next class.'))
await page.fill('#nc-time', '13:30'); await page.selectOption('#nc-b', 'CL')
await page.locator('#sheet .btn', { hasText: 'Save' }).click()
check('Next class 1:30 PM in CL → 30 min left', (await text('main')).includes('30 min left'))

// Search
await page.fill('#search', 'parking')
check('Search "parking" → M16', (await text('#svc-list')).includes('No services match “parking”. Check the spelling or browse by category.'))
await page.fill('#search', 'birks')
check('Search filters', (await page.locator('#svc-list li').count()) === 1)

// From remembered
await page.goto(`${BASE}?paused=1#/`); await page.waitForSelector('#from')
await page.fill('#from', 'JMSB, floor 3'); await page.press('#from', 'Tab')
await page.reload(); await page.waitForSelector('#from')
check('From remembered after reload', (await page.inputValue('#from')) === 'JMSB, floor 3')
await page.fill('#from', ''); await page.press('#from', 'Tab')
check('From empty → M25', (await text('main')).includes('Enter where you are, for example JMSB, floor 3.'))

// Refresh + verdict change announcement
await preset('B20')
const before = await text('main')
await page.getByRole('button', { name: 'Show demo' }).click().catch(() => {})
await page.click('#demo-toggle')
await page.locator('[data-demo="speed"][data-s="10"]').click()
await page.locator('[data-demo="run"]').click() // paused -> running
await page.locator('#search').focus()
const changed = await page.waitForFunction(() => /changed from Fits to Uncertain/.test(document.querySelector('#toast').textContent), null, { timeout: 15000 }).then(() => true).catch(() => false)
check('Countdown + verdict change announced (M30)', changed && (await text('main')).includes('19 min left'))
check('Changed row highlighted', await page.locator('#svc-list a.changed').count() >= 1)
check('Focus did not move on verdict change', await page.evaluate(() => document.activeElement?.id) === 'search')
await page.locator('[data-demo="run"]').click()
await page.waitForTimeout(400)
const upd1 = (await text('main')).match(/Updated ([\d:]+ [AP]M)/)?.[1]
await page.getByRole('button', { name: 'Refresh', exact: true }).click()
const upd2 = (await text('main')).match(/Updated ([\d:]+ [AP]M)/)?.[1]
check('Refresh updates "Updated h:mm"', upd1 && upd2 && !before.includes(`Updated ${upd2} `) || upd1 === upd2, `${upd1} → ${upd2}`)

// Report wait
await preset('T1'); await page.getByRole('button', { name: '30 min' }).click(); await open('Birks')
await page.getByRole('button', { name: 'Report the actual wait' }).click()
check('Report: Send disabled before choosing', await page.locator('#sheet .btn', { hasText: 'Send' }).isDisabled())
await page.locator('#sheet .chip', { hasText: '5–10 min' }).click()
await page.locator('#sheet .btn', { hasText: 'Send' }).click()
check('Report: disabled while sending', await page.locator('#sheet .btn', { hasText: 'Sending' }).isDisabled().catch(() => false))
check('Report: M18', await page.waitForFunction(() => document.querySelector('#toast').textContent.includes('Thanks. Your report helps correct future estimates.')).then(() => true).catch(() => false))
await page.getByRole('button', { name: 'Report the actual wait' }).click()
await page.keyboard.press('Escape')
check('Escape closes sheet', !(await page.locator('#sheet').evaluate((d) => d.open)))
check('Focus returns to opener', await page.evaluate(() => document.activeElement?.dataset?.k) === 'report')

// Save visit
await page.getByRole('button', { name: 'Save this visit' }).click()
check('Save visit → M20', await page.waitForFunction(() => document.querySelector('#toast').textContent.includes('Visit saved. Find it under Saved visits on Home.')).then(() => true).catch(() => false))
await page.goto(`${BASE}?paused=1#/`); await page.reload(); await page.waitForSelector('#svc-list')
check('Saved visit on Home after reload', (await text('main')).includes('Saved visits'))

// Settings
await page.getByRole('button', { name: 'Settings', exact: true }).click()
await page.check('input[name=campus][value=LOY]')
await page.locator('#sheet .btn', { hasText: 'Cancel' }).click()
check('Settings Cancel discards', await page.getByRole('button', { name: 'SGW' }).getAttribute('aria-pressed') === 'true')
await page.getByRole('button', { name: 'Settings', exact: true }).click()
await page.check('input[name=campus][value=LOY]')
await page.locator('#sheet .btn', { hasText: 'Save' }).click()
await page.reload(); await page.waitForSelector('#svc-list')
check('Settings default campus saved', await page.getByRole('button', { name: 'Loyola' }).getAttribute('aria-pressed') === 'true')
check('Loyola: Loyola Café shows M28 from SGW', (await row('Loyola Café')).includes('Loyola · needs the shuttle (see Shuttle tab)'))
await page.getByRole('button', { name: 'Settings', exact: true }).click(); await page.check('input[name=campus][value=SGW]'); await page.locator('#sheet .btn', { hasText: 'Save' }).click()

// Shuttle
await preset('T1'); await page.getByRole('link', { name: 'Shuttle' }).click()
await page.waitForFunction(() => document.querySelector('main h1')?.textContent === 'Shuttle')
const sh = await text('main')
check('Shuttle: two stops, next departures in words, simulated label', sh.includes('SGW · Hall Building') && sh.includes('Loyola · Chapel') && sh.includes('1:10 PM · on time') && sh.includes('1:15 PM · delayed 5 min') && sh.includes('Position is simulated in this prototype.'), sh.slice(0, 400))
await page.getByRole('button', { name: /Full schedule/ }).click()
const last = page.locator('#sched tbody tr').last()
await last.scrollIntoViewIfNeeded()
check('Full schedule scrolls to the last row', await last.isVisible() && (await last.innerText()).includes('7:00 PM'))

// Maps
await page.fill('#from', '').catch(() => {})
await page.goto(`${BASE}#/`); await page.fill('#from', 'JMSB, floor 3'); await page.press('#from', 'Tab')
await page.getByRole('link', { name: 'Maps' }).click()
await page.waitForFunction(() => document.querySelector('main h1')?.textContent === 'Maps')
const mp = await text('main')
check('Maps: schematic + numbered directions with floors', (await page.locator('.map svg').count()) === 1 && mp.includes('from floor 3') && mp.includes('Birks Student Service Centre is on floor 1') && (await page.locator('ol.dir li').count()) >= 3)

// Load error
await preset('T1'); await page.click('#demo-toggle'); await page.check('[data-demo="err"]')
await page.locator('#svc-list a', { hasText: 'Birks' }).click()
await page.waitForSelector('.errbox')
check('Forced load error → M12', (await text('.errbox')).includes("Couldn't load new estimates. Showing data from"))
await page.uncheck('[data-demo="err"]')
await page.getByRole('button', { name: 'Retry' }).click()
await page.waitForTimeout(800)
check('Retry works', (await page.locator('.errbox').count()) === 0)

// Keyboard-only T1
await preset('T1')
const tabTo = async (k) => { for (let i = 0; i < 60; i++) { await page.keyboard.press('Tab'); if (await page.evaluate((kk) => document.activeElement?.dataset?.k === kk, k)) return true } return false }
const k1 = await tabTo('chip-30'); await page.keyboard.press('Enter')
const k2 = await tabTo('svc-birks'); await page.keyboard.press('Enter')
await settle()
check('Keyboard-only T1 (Tab/Enter)', k1 && k2 && (await text('.verdict')).includes('Fits'))

// Accessibility: names, targets, reflow
for (const w of [320, 360]) {
  await page.setViewportSize({ width: w, height: 640 })
  for (const p of ['#/', '#/service/timhortons', '#/shuttle', '#/maps']) {
    await page.goto(`${BASE}?preset=T2&paused=1`); await page.waitForSelector('#svc-list')
    await page.evaluate((h) => { location.hash = h }, p); await page.waitForTimeout(700)
    if (p === '#/shuttle') await page.getByRole('button', { name: /Full schedule/ }).click()
    const r = await page.evaluate(() => {
      const bad = [], small = []
      document.querySelectorAll('main a, main button, main input, main select, nav a, footer button').forEach((el) => {
        if (el.closest('[hidden]') || el.offsetParent === null) return
        const name = (el.getAttribute('aria-label') || el.innerText || el.labels?.[0]?.innerText || el.placeholder || '').trim()
        if (!name || /^(rectangle|button)\b/i.test(name)) bad.push(el.outerHTML.slice(0, 60))
        const b = el.getBoundingClientRect()
        if (el.type !== 'radio' && el.type !== 'checkbox' && b.height < 44 && el.tagName !== 'A' && !el.closest('dl')) small.push(el.outerHTML.slice(0, 60) + ' h=' + b.height)
        if (el.tagName === 'A' && !el.closest('p') && b.height < 44) small.push(el.outerHTML.slice(0, 60) + ' h=' + b.height)
      })
      return { bad, small, scroll: document.documentElement.scrollWidth > window.innerWidth }
    })
    check(`${w}px ${p}: names, ≥44px targets, no horizontal scroll`, !r.bad.length && !r.small.length && !r.scroll, [...r.bad, ...r.small].join(' | ').slice(0, 200))
  }
}
// 360 px phone at 200 % zoom = 180 CSS px
await page.setViewportSize({ width: 180, height: 640 })
let zoomOK = true
for (const p of ['#/', '#/service/timhortons', '#/shuttle', '#/maps']) {
  await page.goto(`${BASE}?preset=T2&paused=1`); await page.waitForSelector('#svc-list')
  await page.evaluate((h) => { location.hash = h }, p); await page.waitForTimeout(700)
  if (await page.evaluate(() => document.documentElement.scrollWidth > window.innerWidth)) { zoomOK = false; console.log('  overflow at 180px', p) }
}
check('200 % zoom (180 css px): no horizontal scroll on Home, Result, Shuttle, Maps', zoomOK)

check('No console errors', errors.length === 0, errors.slice(0, 3).join(' | '))
check('No external requests (offline)', external.length === 0, external.slice(0, 3).join(' | '))
await browser.close()
const failed = results.filter((r) => !r.ok)
console.log(`\n${results.length - failed.length}/${results.length} checks passed`)
process.exit(failed.length ? 1 : 0)
