// CampusQueue Version 1: UI. All numbers come from calc.js.
import * as C from './calc.js'

const $ = (s, r = document) => r.querySelector(s)
const esc = (s) => String(s ?? '').replace(/[&<>"']/g, (c) => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c]))
const LS = 'campusqueue.v1.'
const store = {
  get(k, d) { try { const v = localStorage.getItem(LS + k); return v == null ? d : JSON.parse(v) } catch { return d } },
  set(k, v) { try { localStorage.setItem(LS + k, JSON.stringify(v)) } catch { /* storage unavailable */ } },
}

// French: labels only (spec S6).
const FR = {
  Home: 'Accueil', Shuttle: 'Navette', Maps: 'Carte', 'Can I make it?': 'Est-ce que j’ai le temps ?',
  Refresh: 'Actualiser', Settings: 'Paramètres', Back: 'Retour', 'Try instead': 'Essayez plutôt',
  'How much time do you have until your next class?': 'Combien de temps avant votre prochain cours ?',
  'Time breakdown': 'Détail du temps', 'About this estimate': 'À propos de cette estimation',
  'Report the actual wait': 'Signaler l’attente réelle', 'Save this visit': 'Enregistrer cette visite',
  'Saved visits': 'Visites enregistrées', 'Next departures': 'Prochains départs', Directions: 'Itinéraire',
}
const VERDICT_FR = { Fits: 'Ça passe', Uncertain: 'Incertain', "Doesn't fit": 'Ça ne passe pas' }

const PRESETS = {
  T1: { label: 'T1 · Tue 1:00 PM · To CL · no time set', day: 2, time: '13:00', from: 'JMSB, floor 0', to: 'CL', available: null },
  T2: { label: 'T2 · Tue 12:10 PM · To H · 20 min', day: 2, time: '12:10', from: 'JMSB, floor 0', to: 'H', available: 20 },
  T3: { label: 'T3 · Tue 12:00 PM · To JMSB · 45 min', day: 2, time: '12:00', from: 'JMSB, floor 0', to: 'JMSB', available: 45 },
  TEAM: { label: 'Team session · Tue 12:50 PM · To CL · no time set', day: 2, time: '12:50', from: 'JMSB, floor 0', to: 'CL', available: null },
  B20: { label: 'Boundary · Birks, 20 min → Fits', day: 2, time: '13:00', from: 'JMSB, floor 0', to: 'CL', available: 20 },
  B19: { label: 'Boundary · Birks, 19 min → Uncertain', day: 2, time: '13:00', from: 'JMSB, floor 0', to: 'CL', available: 19 },
  B14: { label: 'Boundary · Birks, 14 min → Doesn’t fit', day: 2, time: '13:00', from: 'JMSB, floor 0', to: 'CL', available: 14 },
  BCLOSE: { label: 'Boundary · Tue 4:58 PM · 30 min (Birks closing)', day: 2, time: '16:58', from: 'JMSB, floor 0', to: 'CL', available: 30 },
  ADV: { label: 'Boundary · Wed 2:00 PM · advisor closed', day: 3, time: '14:00', from: 'H, floor 0', to: 'H', available: 60 },
  ADVOK: { label: 'Extra · Tue 2:00 PM · advisor 60 min', day: 2, time: '14:00', from: 'H, floor 0', to: 'H', available: 60 },
  STALE: { label: 'Boundary · Tim Hortons estimate 75 min old', day: 2, time: '12:10', from: 'JMSB, floor 0', to: 'H', available: 20, override: { timhortons: 75 } },
}

let D = null // data
let walk = null
const settings = store.get('settings', { lang: 'en', campus: 'SGW' })
const S = {
  day: 2, minutes: 780, running: true, speed: 1,
  campus: settings.campus || 'SGW',
  time: null,
  fromText: store.get('from', 'JMSB, floor 0'), fromError: null,
  to: 'CL', search: '', category: 'All',
  otherOpen: false, otherValue: '', otherError: null,
  lastUpdate: 780, refreshCount: 0, est: {}, verdicts: {}, changed: {},
  forceError: false, forceReportFail: false, loading: null, loadError: false,
  saved: store.get('saved', []), mapService: 'birks', homeScroll: 0, preset: null,
}
const t = (s) => (settings.lang === 'fr' ? FR[s] || s : s)
const vword = (v) => (settings.lang === 'fr' ? VERDICT_FR[v] || v : v)

// ---------- derived values ----------
const now = () => Math.floor(S.minutes)
const codes = () => D.buildings.map((b) => b.code)
const bld = (code) => D.buildings.find((b) => b.code === code)
const svc = (id) => D.services.find((s) => s.id === id)
const isFood = (s) => s.category === 'Food'
function available() {
  if (!S.time) return null
  if (S.time.mode === 'class') return Math.max(0, S.time.classStart - now())
  return Math.max(0, S.time.initial - (now() - S.time.setAt))
}
const from = () => C.parseFrom(S.fromText, codes())
function ctx() {
  const f = from()
  const fromCampus = f ? bld(f.building).campus : S.campus
  return { day: S.day, minutes: S.minutes, campus: fromCampus, walk, available: available(), from: f, to: S.to }
}
const withEst = (s) => ({ ...s, wait: { min: S.est[s.id].min, max: S.est[s.id].max } })
const evalSvc = (s) => C.evaluate(withEst(s), ctx())
const age = (id) => now() - S.est[id].updatedAt
const campusName = (c) => (c === 'LOY' ? 'Loyola' : 'SGW')
const shuttleMsg = (s) => `${campusName(s.campus)} · needs the shuttle (see Shuttle tab)`
const fromLabel = (f) => (f.floor === 0 ? `${f.building}, ground floor` : `${f.building}, floor ${f.floor}`)

function resetEstimates(override = {}) {
  S.est = {}
  for (const s of D.services) {
    const ago = override[s.id] ?? s.estimate.updatedMinutesAgo
    S.est[s.id] = { min: s.wait.min, max: s.wait.max, updatedAt: now() - ago }
  }
  S.refreshCount = 0
  S.lastUpdate = now()
}
function syncVerdicts() {
  S.verdicts = Object.fromEntries(D.services.map((s) => [s.id, evalSvc(s).verdict]))
}
function checkChanges(announce) {
  const msgs = []
  for (const s of D.services) {
    const v = evalSvc(s).verdict
    const old = S.verdicts[s.id]
    if (old && v && old !== v) {
      S.changed[s.id] = now() + 3
      msgs.push(`${s.name} changed from ${old} to ${v}.`)
    }
    S.verdicts[s.id] = v
  }
  for (const [id, until] of Object.entries(S.changed)) if (now() >= until) delete S.changed[id]
  if (announce && msgs.length) toast(msgs.join(' '))
  return msgs.length
}
function refresh(auto) {
  S.refreshCount += 1
  for (const s of D.services) {
    const d = C.drift(s.wait, S.refreshCount)
    S.est[s.id] = { ...d, updatedAt: now() }
  }
  S.lastUpdate = now()
  const changed = checkChanges(true)
  if (!auto && !changed) toast(`Estimates updated at ${C.formatTime(S.lastUpdate)}.`)
  render()
}

// ---------- toast / live region ----------
let toastTimer
function toast(msg) {
  const el = $('#toast')
  el.textContent = ''
  clearTimeout(toastTimer)
  setTimeout(() => { el.textContent = msg; el.classList.add('show') }, 30)
  toastTimer = setTimeout(() => { el.classList.remove('show'); el.textContent = '' }, 5000)
}

// ---------- shared bits ----------
const ICON = { Fits: '✓', Uncertain: '?', "Doesn't fit": '✕' }
const CLS = { Fits: 'v-fits', Uncertain: 'v-unc', "Doesn't fit": 'v-no' }
const vchip = (v) => `<span class="vchip ${CLS[v]}"><span aria-hidden="true">${ICON[v]}</span> ${esc(vword(v))}</span>`
const sampleName = (s) => (s.fictional ? ' <span class="muted small">(sample name)</span>' : '')
const back = () => `<a class="btn-link" href="#/" data-act="back" data-k="back">‹ ${t('Back')}</a>`

// ---------- views ----------
function homeView() {
  const av = available()
  const chip = (n) => `<button type="button" class="chip" data-act="chip" data-n="${n}" data-k="chip-${n}" aria-pressed="${S.time?.mode === 'chip' && S.time.chip === n}">${n} min</button>`
  const other = S.otherOpen ? `
    <form class="row-inline" data-form="other" novalidate>
      <div class="field">
        <label for="other-min">Other: minutes until class (1–240)</label>
        <input id="other-min" data-k="other-min" inputmode="numeric" autocomplete="off" value="${esc(S.otherValue)}"
          ${S.otherError ? 'aria-invalid="true" aria-describedby="other-err"' : ''}>
        ${S.otherError ? `<p id="other-err" class="err">${esc(S.otherError)}</p>` : ''}
      </div>
      <button class="btn" style="width:auto;margin-top:28px" data-k="other-set">Set</button>
    </form>` : ''
  const timeLine = S.time
    ? `<p><strong>${av} min left</strong>${S.time.mode === 'class' ? ` <span class="muted">· class at ${C.formatTime(S.time.classStart)} in ${esc(S.to)}</span>` : ''}</p>`
    : '<p class="muted">Add your free time to see what fits.</p>'
  const f = from()
  const fromOpts = D.buildings.flatMap((b) => [0, 1, 2, 3, 4].map((n) => `<option value="${b.code}, floor ${n}">`)).join('')
  const toOpts = D.buildings.map((b) => `<option value="${b.code}" ${b.code === S.to ? 'selected' : ''}>${esc(b.code)} · ${esc(b.name)}</option>`).join('')
  const cats = ['All', ...new Set(D.services.filter((s) => s.campus === S.campus).map((s) => s.category))]
  const saved = S.saved.length ? `
    <section class="card" aria-labelledby="saved-h"><h2 id="saved-h">${t('Saved visits')}</h2>
      <ul class="list" style="border:0">${S.saved.map((v, i) => `<li><a class="svc" href="#/service/${v.id}" data-k="saved-${i}"><span><span class="name">${esc(v.name)}</span><span class="meta">Saved ${esc(v.at)} · worst case ${v.worst} min</span></span>${v.verdict ? vchip(v.verdict) : ''}</a></li>`).join('')}</ul>
    </section>` : ''
  return `
  <header class="head"><div class="head-row"><h1>${t('Can I make it?')}</h1>
    <div class="icon-btns">
      <button type="button" class="icon-btn" data-act="refresh" data-k="refresh"><span class="ic" aria-hidden="true">⟳</span>${t('Refresh')}</button>
      <button type="button" class="icon-btn" data-act="settings" data-k="settings"><span class="ic" aria-hidden="true">⚙</span>${t('Settings')}</button>
    </div></div></header>
  <div class="stack">
    <section class="card" aria-labelledby="time-h">
      <h2 id="time-h">${t('How much time do you have until your next class?')}</h2>
      <div class="chips" role="group" aria-label="Free time">${[15, 30, 45].map(chip).join('')}
        <button type="button" class="chip" data-act="other" data-k="chip-other" aria-expanded="${S.otherOpen}" aria-pressed="${S.time?.mode === 'other'}">Other</button></div>
      ${other}
      <button type="button" class="btn-link" data-act="nextclass" data-k="nextclass">Use my next class instead</button>
      ${timeLine}
      <p class="small muted">Updated ${C.formatTime(S.lastUpdate)} · updates every 3 min</p>
    </section>
    <section class="card" aria-label="Route">
      <div class="field">
        <label for="from">From (where you are now)</label>
        <input id="from" data-k="from" list="from-list" autocomplete="off" placeholder="Building and floor, for example JMSB, floor 3" value="${esc(S.fromText)}"
          ${S.fromError ? 'aria-invalid="true" aria-describedby="from-err"' : ''}>
        <datalist id="from-list">${fromOpts}</datalist>
        ${S.fromError ? `<p id="from-err" class="err">${esc(S.fromError)}</p>` : f ? `<p class="hint">You are in ${esc(bld(f.building).name)}, ${f.floor === 0 ? 'ground floor' : `floor ${f.floor}`}.</p>` : ''}
      </div>
      <div class="field" style="margin-top:12px">
        <label for="to">To (building of your next class)</label>
        <select id="to" data-k="to">${toOpts}</select>
      </div>
    </section>
    <div class="seg" role="group" aria-label="Campus">
      <button type="button" data-act="campus" data-c="SGW" data-k="campus-SGW" aria-pressed="${S.campus === 'SGW'}">SGW</button>
      <button type="button" data-act="campus" data-c="LOY" data-k="campus-LOY" aria-pressed="${S.campus === 'LOY'}">Loyola</button>
    </div>
    <div class="field"><label for="search" class="sr-only">Search services</label>
      <input id="search" data-k="search" type="search" autocomplete="off" placeholder="Search services" value="${esc(S.search)}" aria-controls="svc-list"></div>
    <div class="chips" role="group" aria-label="Category">${cats.map((c) => `<button type="button" class="chip" data-act="cat" data-c="${esc(c)}" data-k="cat-${esc(c)}" aria-pressed="${S.category === c}">${esc(c)}</button>`).join('')}</div>
    ${saved}
    <section aria-labelledby="svc-h"><h2 id="svc-h" class="sr-only">Services</h2><div id="svc-list">${listHTML()}</div></section>
  </div>`
}

function listHTML() {
  const q = S.search.trim().toLowerCase()
  let items = D.services.filter((s) => s.campus === S.campus)
  if (S.category !== 'All') items = items.filter((s) => s.category === S.category)
  if (q) {
    const all = D.services.filter((s) => (S.category === 'All' || s.category === S.category))
    items = all.filter((s) => `${s.name} ${s.category} ${s.building}`.toLowerCase().includes(q))
  }
  if (!items.length) return `<p class="card" role="status">No services match “${esc(S.search.trim())}”. Check the spelling or browse by category.</p>`
  return `<ul class="list">${items.map((s) => {
    const r = evalSvc(s)
    const st = C.openState(s, S.day, S.minutes)
    let meta, chip = ''
    if (r.otherCampus) meta = shuttleMsg(s)
    else if (r.noFrom) meta = `${esc(st.label)} · enter where you are to see times`
    else if (r.noRoute) meta = `${esc(st.label)} · no walking time in the sample data for this route`
    else {
      meta = `${st.open ? '<span aria-hidden="true">●</span> Open' : '<span aria-hidden="true">○</span> ' + esc(st.label)} · worst case ${r.worst} min`
      if (r.verdict) chip = vchip(r.verdict)
    }
    return `<li><a class="svc${S.changed[s.id] ? ' changed' : ''}" href="#/service/${s.id}" data-k="svc-${s.id}">
      <span><span class="name">${esc(s.name)}${sampleName(s)}</span><span class="meta">${meta}</span></span>${chip}</a></li>`
  }).join('')}</ul>`
}

function resultView(id) {
  const s = svc(id)
  if (!s) return `<div class="pad">${back()}<h1>Service not found</h1></div>`
  const st = C.openState(s, S.day, S.minutes)
  const head = `<header class="head">${back()}<h1>${esc(s.name)}${sampleName(s)}</h1>
    <p class="sub">${esc(bld(s.building).name)} · ${campusName(s.campus)} · ${st.open ? `Open until ${C.formatTime(st.until)}` : esc(st.label)}</p></header>`
  if (S.loading === id) {
    return `${head}<div class="stack"><p role="status">Checking estimates…</p><div class="skeleton"></div><div class="skeleton"></div></div>`
  }
  const r = evalSvc(s)
  const av = available()
  const errBox = S.loadError ? `<div class="errbox" role="alert"><p>Couldn't load new estimates. Showing data from ${C.formatTime(S.lastUpdate)}.</p>
    <button type="button" class="btn secondary" style="margin-top:8px" data-act="retry" data-k="retry">Retry</button></div>` : ''

  let verdict
  if (r.otherCampus) verdict = `<div class="verdict v-neutral"><p class="big">${esc(shuttleMsg(s))}</p><p><a href="#/shuttle">Open the Shuttle tab</a></p></div>`
  else if (r.noFrom) verdict = `<div class="verdict v-neutral"><p>Enter where you are, for example JMSB, floor 3.</p><p><a href="#/">Go to Home</a></p></div>`
  else if (r.noRoute) verdict = `<div class="verdict v-neutral"><p class="big">No estimate for this route</p><p>The sample data has no walking time between ${esc(s.building)} and ${esc(S.to)}, so no verdict is shown.</p></div>`
  else if (!r.verdict) verdict = `<div class="verdict v-neutral"><p class="big">No time set</p><p>Add your free time to see what fits. <a href="#/">Set it on Home</a></p></div>`
  else verdict = `<section class="verdict ${CLS[r.verdict]}" aria-labelledby="verdict-h"><h2 id="verdict-h" class="big"><span aria-hidden="true">${ICON[r.verdict]}</span> ${esc(vword(r.verdict))}</h2><p>${esc(r.reason)}</p></section>`

  let alts = ''
  if (r.verdict === C.VERDICT.UNCERTAIN || r.verdict === C.VERDICT.NO) {
    const list = C.alternatives(D.services, s, ctx(), withEst)
    alts = `<section aria-labelledby="alt-h"><h2 id="alt-h" style="margin-bottom:8px">${t('Try instead')}</h2>${list.length
      ? `<ul class="list">${list.map(({ service: a, r: ar }) => `<li><a class="svc" href="#/service/${a.id}" data-k="alt-${a.id}"><span><span class="name">${esc(a.name)}${sampleName(a)}</span><span class="meta">${esc(a.building)} building · worst case ${ar.worst} min</span></span>${vchip(ar.verdict)}</a></li>`).join('')}</ul>`
      : `<p class="card">No other option fits your ${av} min.</p>`}</section>`
  }

  let breakdown = ''
  if (!r.otherCampus && !r.noFrom && !r.noRoute) {
    const f = from()
    const svcRange = r.svcMin === r.svcMax ? `about ${r.svcMin} min` : `${r.svcMin}–${r.svcMax} min`
    breakdown = `<section class="card" aria-labelledby="bd-h"><h2 id="bd-h">${t('Time breakdown')}</h2><dl class="bd">
      <dt>Walk from ${esc(fromLabel(f))}${r.floorPenalty ? ' (+1 min stairs or elevator)' : ''}</dt><dd>${C.fmtMin(r.walkThere)} min</dd>
      <dt>Wait (estimate)</dt><dd>${r.waitMin}–${r.waitMax} min</dd>
      <dt>${isFood(s) ? 'Order and pick up' : 'Service time'}</dt><dd>${svcRange}</dd>
      <dt>Walk to your class in ${esc(S.to)}${r.walkToNext === 0 ? ' (same building)' : ''}</dt><dd>${C.fmtMin(r.walkToNext)} min</dd>
      <dt class="total">Best case</dt><dd class="total">${r.best} min</dd>
      <dt><strong>Worst case (used for the verdict)</strong></dt><dd>${r.worst} min</dd>
      ${av !== null ? `<dt>You have</dt><dd>${av} min</dd>` : ''}
    </dl>${isFood(s) ? '<p class="small" style="margin-top:12px"><span aria-hidden="true">ⓘ</span> <strong>Eating time is not included.</strong> Times cover ordering and picking up your food only.</p>' : ''}</section>`
  }
  const e = S.est[s.id]
  const src = s.estimate.source.startsWith('AI prediction')
    ? `<span class="tag">AI prediction</span>${esc(s.estimate.source.slice('AI prediction'.length))}`
    : esc(s.estimate.source)
  const stale = C.staleMessage(age(s.id))
  const est = `<section class="card" aria-labelledby="est-h"><h2 id="est-h">${t('About this estimate')}</h2>
    <p>Wait: <strong>${e.min}–${e.max} min</strong></p><p>Source: ${src}</p>
    <p>Last updated: <strong>${age(s.id)} min ago</strong> (${C.formatTime(e.updatedAt)})</p>
    <p><a href="#/estimates" data-k="how">How estimates work</a></p></section>
    ${stale ? `<p class="warn">${esc(stale)}</p>` : ''}`
  return `${head}<div class="stack">${errBox}${verdict}${alts}${breakdown}${est}
    <p class="muted">Times are estimates. You make the final decision.</p>
    <div style="display:grid;gap:8px">
      <button type="button" class="btn secondary" data-act="report" data-id="${s.id}" data-k="report">${t('Report the actual wait')}</button>
      <button type="button" class="btn secondary" data-act="save" data-id="${s.id}" data-k="save">${t('Save this visit')}</button>
      <a class="btn-link" href="#/maps/${s.id}" data-k="map">Show the route on the map</a>
    </div></div>`
}

function estimatesView() {
  return `<header class="head">${back()}<h1>How estimates work</h1></header><div class="stack">
  <section class="card"><h2>Where the numbers come from</h2><p><span class="tag">AI prediction</span> from past weeks: a prediction of the wait at this time of day, based on earlier weeks. <strong>Posted by staff</strong>: the office posted its own wait.</p>
  <p class="small muted" style="margin-top:8px">In this prototype there is no real AI and no live data. All estimates are fictional sample data.</p></section>
  <section class="card"><h2>What a range means</h2><p>“Wait 6–17 min” means the wait is usually between 6 and 17 minutes. The total adds the walk there, the wait, the service time and the walk to your class.</p></section>
  <section class="card"><h2>Why the worst case decides</h2><p><strong>Fits</strong>: even the worst case fits in your time. <strong>Uncertain</strong>: only the best case fits, so it depends on the wait. <strong>Doesn’t fit</strong>: even the best case is too long, or the service is closed when you arrive.</p></section>
  <section class="card"><h2>How fresh is it?</h2><p>Each estimate shows when it was last updated. Estimates refresh every 3 minutes. If one is more than an hour old, you will see a warning.</p></section>
  <p class="muted">Times are estimates. You make the final decision.</p></div>`
}

// Shuttle (simulated)
function departures() {
  const sh = D.shuttle
  const first = C.toMinutes(sh.firstDeparture), last = C.toMinutes(sh.lastDeparture)
  const rows = []
  for (let m = first, i = 0; m <= last; m += sh.everyMinutes, i++) {
    rows.push({
      LOY: { t: m, delay: i % 4 === 3 ? 5 : 0 },
      SGW: { t: m - 5, delay: i % 4 === 1 ? 5 : 0 },
    })
  }
  return rows
}
const status = (d) => (d.delay ? `delayed ${d.delay} min` : 'on time')
function shuttleView() {
  const weekday = S.day >= 1 && S.day <= 5
  const rows = departures()
  const nx = (c) => rows.map((r) => r[c]).filter((d) => d.t + d.delay >= now()).slice(0, 2)
  const pos = (c, to) => {
    const past = rows.map((r) => r[c]).filter((d) => d.t + d.delay <= now()).pop()
    if (!past) return `No bus has left ${campusName(c)} yet today.`
    const el = now() - (past.t + past.delay)
    if (el === 0) return `Leaving ${campusName(c)} now, about ${D.shuttle.rideMinutes} min to ${to}.`
    if (el < D.shuttle.rideMinutes) return `On the way from ${campusName(c)} to ${to}, about ${D.shuttle.rideMinutes - el} min left.`
    return `The last bus from ${campusName(c)} has arrived at ${to}.`
  }
  const block = (c, name) => `<h3 style="margin-top:8px">From ${name}</h3>${nx(c).length ? nx(c).map((d) => `<p class="dep"><span>${C.formatTime(d.t)} · ${status(d)}</span><strong>in ${d.t + d.delay - now()} min</strong></p>`).join('') : '<p>No more departures today.</p>'}`
  return `<header class="head"><h1>${t('Shuttle')}</h1><p class="sub">SGW ↔ Loyola · sample schedule and simulated position. Simulated in this prototype.</p></header><div class="stack">
    <section class="card"><h2>Stops</h2>${D.shuttle.stops.map((s) => `<p>${esc(s.name)}</p>`).join('')}<p class="small muted">About ${D.shuttle.rideMinutes} min ride · ${esc(D.shuttle.days)}</p></section>
    <section class="card" aria-labelledby="dep-h"><h2 id="dep-h">${t('Next departures')}</h2>
      ${weekday ? block('SGW', 'SGW') + block('LOY', 'Loyola') : '<p>No shuttle today. It runs Monday to Friday.</p>'}
      <button type="button" class="btn-link" data-act="sched" data-k="sched" aria-expanded="${!!S.schedOpen}" aria-controls="sched">Full schedule ${S.schedOpen ? '▴' : '›'}</button>
      ${S.schedOpen ? `<div id="sched" class="sched" role="region" aria-label="Full schedule, Monday to Friday" tabindex="0"><table><caption class="sr-only">Monday to Friday departures</caption>
        <thead><tr><th scope="col">From SGW</th><th scope="col">From Loyola</th></tr></thead>
        <tbody>${rows.map((r) => `<tr><td>${C.formatTime(r.SGW.t)}</td><td>${C.formatTime(r.LOY.t)}</td></tr>`).join('')}</tbody></table></div>` : ''}
    </section>
    <section class="card"><h2>Where is the shuttle?</h2>${weekday ? `<p>${pos('SGW', 'Loyola')}</p><p>${pos('LOY', 'SGW')}</p>` : '<p>No buses are running today.</p>'}
      <p class="muted">Position is simulated in this prototype.</p></section></div>`
}

// Maps: schematic, drawn by the app
const POS = { GM: [20, 16], H: [140, 16], EV: [260, 16], JMSB: [20, 144], LB: [140, 144], CL: [260, 144] }
function mapsView(id) {
  const s = svc(id || S.mapService) || svc('birks')
  S.mapService = s.id
  const f = from()
  const opts = D.services.map((x) => `<option value="${x.id}" ${x.id === s.id ? 'selected' : ''}>${esc(x.name)}</option>`).join('')
  const pick = `<div class="field"><label for="map-svc">Destination</label><select id="map-svc" data-k="map-svc">${opts}</select></div>`
  if (!f) return `<header class="head"><h1>${t('Maps')}</h1></header><div class="stack">${pick}<p class="card">Enter where you are on Home, for example JMSB, floor 3.</p></div>`
  const fb = bld(f.building), sb = bld(s.building)
  if (fb.campus !== sb.campus) {
    return `<header class="head"><h1>${t('Maps')}</h1><p class="sub">Route to ${esc(s.name)}</p></header><div class="stack">${pick}
      <p class="card">${esc(s.name)} is on the ${campusName(sb.campus)} campus. ${esc(shuttleMsg(s))}. <a href="#/shuttle">Open the Shuttle tab</a></p></div>`
  }
  const w = walk(f.building, s.building)
  const steps = []
  if (f.floor !== 0) steps.push(`Take the stairs or elevator from floor ${f.floor} down to the ground floor of ${fb.code}.`)
  if (f.building === s.building) steps.push(`Stay in ${fb.code}. ${s.name} is in this building.`)
  else {
    steps.push(`Leave ${fb.code} by the main street exit.`)
    steps.push(`Walk along the main street to the ${sb.code} building (about ${C.fmtMin(w)} min).`)
  }
  steps.push(`Enter ${sb.code}. ${s.name} is on ${s.floor === 0 ? 'the ground floor' : `floor ${s.floor} (take the stairs or elevator)`}.`)
  let svg = ''
  if (POS[f.building] && POS[s.building]) {
    const box = (c, hl) => { const [x, y] = POS[c]; return `<rect x="${x}" y="${y}" width="80" height="56" rx="6" fill="${hl ? '#E3F3E8' : '#fff'}" stroke="${hl ? '#1E7A43' : '#767C8C'}" stroke-width="${hl ? 3 : 1.5}"/><text x="${x + 40}" y="${y + 33}" text-anchor="middle" font-size="15" font-weight="700" fill="#1A1C24">${c}</text>` }
    const anchor = (c) => { const [x, y] = POS[c]; return [x + 40, y < 100 ? y + 56 : y] }
    const [ax, ay] = anchor(f.building), [bx, by] = anchor(s.building)
    const path = f.building === s.building ? '' : `<path d="M${ax},${ay} L${ax},108 L${bx},108 L${bx},${by}" fill="none" stroke="#2B44B8" stroke-width="4" stroke-dasharray="8 6"/>`
    svg = `<svg viewBox="0 0 360 216" role="img" aria-label="Schematic route from ${fb.code} to ${sb.code}"><rect x="0" y="94" width="360" height="28" fill="#E4E6EB"/>
      ${Object.keys(POS).map((c) => box(c, c === s.building)).join('')}${path}<circle cx="${ax}" cy="${ay}" r="7" fill="#2B44B8"/><text x="${ax + 10}" y="${ay < 100 ? ay + 18 : ay - 8}" font-size="12" fill="#2B44B8">You</text></svg>`
  }
  return `<header class="head"><h1>${t('Maps')}</h1><p class="sub">Route to ${esc(s.name)} · about ${C.fmtMin(w + (f.floor ? 1 : 0))} min walk</p></header><div class="stack">${pick}
    ${svg ? `<section class="card map">${svg}<p class="small muted" style="margin-top:8px">Schematic map, not to scale (simulated).</p></section>` : ''}
    <section class="card" aria-labelledby="dir-h"><h2 id="dir-h">${t('Directions')}</h2><ol class="dir">${steps.map((x) => `<li>${esc(x)}</li>`).join('')}</ol></section></div>`
}

// ---------- routing / render ----------
const main = () => $('#main')
function route() {
  const h = location.hash.replace(/^#/, '') || '/'
  const m = h.match(/^\/service\/([\w-]+)/)
  if (m) return { name: 'service', id: m[1] }
  if (h.startsWith('/estimates')) return { name: 'estimates' }
  if (h.startsWith('/shuttle')) return { name: 'shuttle' }
  const mm = h.match(/^\/maps(?:\/([\w-]+))?/)
  if (mm) return { name: 'maps', id: mm[1] }
  return { name: 'home' }
}
function view() {
  const r = route()
  if (r.name === 'service') return resultView(r.id)
  if (r.name === 'estimates') return estimatesView()
  if (r.name === 'shuttle') return shuttleView()
  if (r.name === 'maps') return mapsView(r.id)
  return homeView()
}
function render(focusHeading = false) {
  const a = document.activeElement
  const k = a && main().contains(a) ? a.dataset.k : null
  let sel = null
  if (k && typeof a.selectionStart === 'number') sel = [a.selectionStart, a.selectionEnd]
  main().innerHTML = view()
  const r = route()
  document.querySelectorAll('.tabs a').forEach((el) => {
    const tab = el.dataset.tab
    const on = (tab === 'home' && (r.name === 'home' || r.name === 'service' || r.name === 'estimates')) || tab === r.name
    if (on) el.setAttribute('aria-current', 'page'); else el.removeAttribute('aria-current')
    const lab = el.querySelector('[data-i18n]'); lab.textContent = t(lab.dataset.i18n)
  })
  $('#clock').textContent = `${C.DAY_NAMES[S.day].slice(0, 3)} ${C.formatTime(S.minutes)}`
  document.documentElement.lang = settings.lang === 'fr' ? 'fr' : 'en'
  if (focusHeading) {
    const h1 = main().querySelector('h1')
    if (h1) { h1.setAttribute('tabindex', '-1'); h1.focus({ preventScroll: true }) }
  } else if (k) {
    const el = main().querySelector(`[data-k="${CSS.escape(k)}"]`)
    if (el) { el.focus({ preventScroll: true }); if (sel) try { el.setSelectionRange(...sel) } catch { /* not a text field */ } }
  }
}
function renderList() {
  const el = $('#svc-list')
  if (el) el.innerHTML = listHTML()
}

let lastRoute = null
let firstRoute = true
function onRoute() {
  const r = route()
  if (lastRoute === 'home') S.homeScroll = window.scrollY
  if (r.name === 'service') {
    S.loading = r.id
    S.loadError = false
    setTimeout(() => {
      if (S.loading !== r.id) return
      S.loading = null
      S.loadError = S.forceError
      if (route().name === 'service') render()
    }, 500)
  } else S.loading = null
  render(!firstRoute)
  if (r.name === 'home') window.scrollTo(0, S.homeScroll)
  else window.scrollTo(0, 0)
  lastRoute = r.name
  firstRoute = false
}

// ---------- sheets ----------
let opener = null
function openSheet(html, focusSel) {
  const d = $('#sheet')
  opener = document.activeElement
  d.innerHTML = html
  d.showModal()
  const f = focusSel && d.querySelector(focusSel)
  if (f) f.focus()
}
function closeSheet() {
  const d = $('#sheet')
  if (d.open) d.close()
}
$('#sheet').addEventListener('close', () => {
  const k = opener?.dataset?.k
  const el = (k && main().querySelector(`[data-k="${CSS.escape(k)}"]`)) || opener
  if (el && document.contains(el)) el.focus()
})

function nextClassSheet(err = {}, vals = {}) {
  const opts = D.buildings.map((b) => `<option value="${b.code}" ${vals.building === b.code ? 'selected' : ''}>${esc(b.code)} · ${esc(b.name)}</option>`).join('')
  openSheet(`<form data-form="nextclass" novalidate><h2 id="sheet-title">Your next class</h2>
    <div class="field"><label for="nc-time">Class start time</label>
      <input id="nc-time" type="time" value="${esc(vals.time || '')}" ${err.time ? 'aria-invalid="true" aria-describedby="nc-time-err"' : ''}>
      ${err.time ? `<p id="nc-time-err" class="err">${esc(err.time)}</p>` : ''}</div>
    <div class="field" style="margin-top:12px"><label for="nc-b">Building</label>
      <select id="nc-b" ${err.building ? 'aria-invalid="true" aria-describedby="nc-b-err"' : ''}><option value="">Choose a building</option>${opts}</select>
      ${err.building ? `<p id="nc-b-err" class="err">${esc(err.building)}</p>` : ''}</div>
    <div class="actions"><button class="btn">Save</button><button type="button" class="btn secondary" data-act="close">Cancel</button></div></form>`,
  err.time ? '#nc-time' : err.building ? '#nc-b' : '#nc-time')
}

const RANGES = ['0–5', '5–10', '10–20', '20–40', '40+']
function reportSheet(id, chosen = null, failed = false, sending = false) {
  const s = svc(id)
  openSheet(`<form data-form="report" data-id="${id}" novalidate><h2 id="sheet-title">Report the actual wait</h2>
    <p>How long did you wait at ${esc(s.name)}?</p>
    <div class="chips" role="group" aria-label="Actual wait" style="margin-top:8px">${RANGES.map((r) => `<button type="button" class="chip" data-act="range" data-r="${r}" aria-pressed="${chosen === r}">${r} min</button>`).join('')}</div>
    ${failed ? '<p class="err" role="alert">Couldn\'t send your report. Try again.</p>' : ''}
    <p class="small muted" style="margin-top:8px">Stored only in this browser (simulated). Nothing is sent anywhere.</p>
    <div class="actions"><button class="btn" ${!chosen || sending ? 'disabled' : ''}>${sending ? 'Sending…' : failed ? 'Try again' : 'Send'}</button>
      <button type="button" class="btn secondary" data-act="close">Cancel</button></div></form>`, chosen ? '.btn' : '.chip')
  $('#sheet').dataset.chosen = chosen || ''
}

function settingsSheet() {
  openSheet(`<form data-form="settings" novalidate><h2 id="sheet-title">${t('Settings')}</h2>
    <fieldset style="border:0;padding:0;margin:0 0 12px"><legend style="font-weight:600">Language</legend>
      <label style="font-weight:400;display:flex;gap:8px;align-items:center;min-height:44px"><input type="radio" name="lang" value="en" ${settings.lang !== 'fr' ? 'checked' : ''}> English</label>
      <label style="font-weight:400;display:flex;gap:8px;align-items:center;min-height:44px"><input type="radio" name="lang" value="fr" ${settings.lang === 'fr' ? 'checked' : ''}> Français (labels only)</label></fieldset>
    <fieldset style="border:0;padding:0;margin:0 0 12px"><legend style="font-weight:600">Default campus</legend>
      <label style="font-weight:400;display:flex;gap:8px;align-items:center;min-height:44px"><input type="radio" name="campus" value="SGW" ${settings.campus !== 'LOY' ? 'checked' : ''}> SGW</label>
      <label style="font-weight:400;display:flex;gap:8px;align-items:center;min-height:44px"><input type="radio" name="campus" value="LOY" ${settings.campus === 'LOY' ? 'checked' : ''}> Loyola</label></fieldset>
    <div class="field"><label for="set-from">From location</label><input id="set-from" list="from-list-s" value="${esc(S.fromText)}" placeholder="Building and floor, for example JMSB, floor 3">
      <datalist id="from-list-s">${D.buildings.flatMap((b) => [0, 1, 2, 3, 4].map((n) => `<option value="${b.code}, floor ${n}">`)).join('')}</datalist></div>
    <p style="margin-top:12px"><a href="#/estimates" data-act="close-nav">About estimates</a></p>
    <div class="actions"><button class="btn">Save</button><button type="button" class="btn secondary" data-act="close">Cancel</button></div></form>`, 'input[name=lang]:checked')
}

// ---------- events ----------
function setTime(t2, msgMin) {
  S.time = t2
  syncVerdicts()
  S.changed = {}
  render()
  toast(`Time set: ${msgMin} min. Verdicts updated.`)
}
document.addEventListener('click', (e) => {
  const b = e.target.closest('[data-act]')
  if (!b) return
  const act = b.dataset.act
  if (act === 'chip') { S.otherOpen = false; S.otherError = null; const n = Number(b.dataset.n); setTime({ mode: 'chip', chip: n, initial: n, setAt: now() }, n) }
  else if (act === 'other') { S.otherOpen = !S.otherOpen; render(); if (S.otherOpen) $('#other-min')?.focus() }
  else if (act === 'nextclass') nextClassSheet({}, { building: S.to })
  else if (act === 'refresh') refresh(false)
  else if (act === 'settings') settingsSheet()
  else if (act === 'campus') { S.campus = b.dataset.c; S.category = 'All'; render() }
  else if (act === 'cat') { S.category = b.dataset.c; render() }
  else if (act === 'back') { e.preventDefault(); if (history.length > 1 && S.cameFromApp) history.back(); else location.hash = '#/' }
  else if (act === 'retry') { S.loadError = false; S.loading = route().id; render(); setTimeout(() => { S.loading = null; S.loadError = S.forceError; render(); $('[data-k="retry"]')?.focus() || main().querySelector('h1')?.focus() }, 500) }
  else if (act === 'report') reportSheet(b.dataset.id)
  else if (act === 'save') {
    const s = svc(b.dataset.id), r = evalSvc(s)
    S.saved = [{ id: s.id, name: s.name, at: `${C.DAY_NAMES[S.day].slice(0, 3)} ${C.formatTime(S.minutes)}`, worst: r.worst, verdict: r.verdict }, ...S.saved.filter((v) => v.id !== s.id)].slice(0, 10)
    store.set('saved', S.saved)
    toast('Visit saved. Find it under Saved visits on Home.')
  }
  else if (act === 'sched') { S.schedOpen = !S.schedOpen; render() }
  else if (act === 'close') closeSheet()
  else if (act === 'close-nav') closeSheet()
  else if (act === 'range') {
    const f = b.closest('form')
    reportSheet(f.dataset.id, b.dataset.r)
  }
})

document.addEventListener('submit', (e) => {
  const f = e.target
  const kind = f.dataset.form
  if (!kind) return
  e.preventDefault()
  if (kind === 'other') {
    S.otherValue = $('#other-min').value
    const v = C.validateMinutes(S.otherValue)
    if (v.error) { S.otherError = v.error; render(); $('#other-min').focus(); return }
    S.otherError = null
    S.otherOpen = true
    setTime({ mode: 'other', initial: v.value, setAt: now() }, v.value)
  } else if (kind === 'nextclass') {
    const vals = { time: $('#nc-time').value, building: $('#nc-b').value }
    const r = C.validateNextClass({ ...vals, now: S.minutes })
    if (r.errors) { closeSheet(); nextClassSheet(r.errors, vals); return }
    S.to = vals.building
    closeSheet()
    S.otherOpen = false
    setTime({ mode: 'class', classStart: r.start }, r.available)
  } else if (kind === 'report') {
    const id = f.dataset.id, chosen = $('#sheet').dataset.chosen
    if (!chosen) return
    reportSheet(id, chosen, false, true)
    setTimeout(() => {
      if (S.forceReportFail) { reportSheet(id, chosen, true); return }
      const reports = store.get('reports', [])
      reports.push({ id, range: chosen, at: C.formatTime(S.minutes) })
      store.set('reports', reports)
      closeSheet()
      toast('Thanks. Your report helps correct future estimates.')
    }, 600)
  } else if (kind === 'settings') {
    const fd = new FormData(f)
    settings.lang = fd.get('lang')
    settings.campus = fd.get('campus')
    store.set('settings', settings)
    S.campus = settings.campus
    const nf = $('#set-from').value
    if (C.parseFrom(nf, codes())) { S.fromText = nf; S.fromError = null; store.set('from', nf) }
    syncVerdicts()
    closeSheet()
    render()
    toast('Settings saved.')
  }
})

function commitFrom(value, final) {
  S.fromText = value
  const p = C.parseFrom(value, codes())
  if (!value.trim()) S.fromError = final ? 'Enter where you are, for example JMSB, floor 3.' : null
  else if (!p) S.fromError = final ? 'Choose a building from the list, for example JMSB, floor 3.' : null
  else { S.fromError = null; store.set('from', value) }
  syncVerdicts()
}
document.addEventListener('input', (e) => {
  const el = e.target
  if (el.id === 'search') { S.search = el.value; renderList() }
  else if (el.id === 'from') { commitFrom(el.value, false); renderList() }
  else if (el.id === 'other-min') S.otherValue = el.value
})
document.addEventListener('change', (e) => {
  const el = e.target
  if (el.id === 'from') { commitFrom(el.value, true); render() }
  else if (el.id === 'to') { S.to = el.value; syncVerdicts(); render() }
  else if (el.id === 'map-svc') location.hash = `#/maps/${el.value}`
})
window.addEventListener('hashchange', () => { S.cameFromApp = true; onRoute() })

// ---------- demo controls ----------
function demoHTML() {
  const days = C.DAY_NAMES.map((d, i) => `<option value="${i}" ${i === S.day ? 'selected' : ''}>${d}</option>`).join('')
  const hh = String(Math.floor(now() / 60)).padStart(2, '0'), mm = String(now() % 60).padStart(2, '0')
  return `<h2>Demo controls (simulated clock)</h2>
  <div><p class="small muted">Load a scenario:</p><div class="chips">${Object.entries(PRESETS).map(([k, p]) => `<button type="button" class="chip" data-demo="preset" data-p="${k}" aria-pressed="${S.preset === k}">${esc(p.label)}</button>`).join('')}</div></div>
  <div class="row-inline">
    <div class="field"><label for="demo-day">Day</label><select id="demo-day">${days}</select></div>
    <div class="field"><label for="demo-time">Time</label><input id="demo-time" type="time" value="${hh}:${mm}"></div>
    <button type="button" class="btn" style="width:auto;margin-top:28px" data-demo="settime">Set</button></div>
  <div class="chips" role="group" aria-label="Clock">
    <button type="button" class="chip" data-demo="run" aria-pressed="${S.running}">${S.running ? 'Clock running' : 'Clock paused'}</button>
    <button type="button" class="chip" data-demo="speed" data-s="1" aria-pressed="${S.speed === 1}">×1</button>
    <button type="button" class="chip" data-demo="speed" data-s="10" aria-pressed="${S.speed === 10}">×10</button>
    <button type="button" class="chip" data-demo="reset">Reset to scenario</button></div>
  <label style="display:flex;gap:8px;align-items:center;min-height:44px;font-weight:400"><input type="checkbox" data-demo="err" ${S.forceError ? 'checked' : ''}> Force load error (result screen)</label>
  <label style="display:flex;gap:8px;align-items:center;min-height:44px;font-weight:400"><input type="checkbox" data-demo="repfail" ${S.forceReportFail ? 'checked' : ''}> Force report failure</label>
  <div class="row-inline"><div class="field"><label for="demo-svc">Estimate age: service</label><select id="demo-svc">${D.services.map((s) => `<option value="${s.id}">${esc(s.name)}</option>`).join('')}</select></div>
    <div class="field"><label for="demo-age">Minutes old</label><input id="demo-age" inputmode="numeric" value="75"></div>
    <button type="button" class="btn" style="width:auto;margin-top:28px" data-demo="age">Set age</button></div>
  <button type="button" class="btn secondary" data-demo="clear">Clear saved visits, reports and settings</button>`
}
function renderDemo() { const d = $('#demo'); if (!d.hidden) d.innerHTML = demoHTML() }
function applyPreset(key) {
  const p = PRESETS[key]
  S.preset = key
  S.day = p.day
  S.minutes = C.toMinutes(p.time)
  S.fromText = p.from; S.fromError = null; store.set('from', p.from)
  S.to = p.to
  S.campus = 'SGW'; S.search = ''; S.category = 'All'
  S.otherOpen = false; S.otherError = null; S.otherValue = ''
  S.time = p.available == null ? null : { mode: 'other', initial: p.available, setAt: now() }
  if (p.available != null) { S.otherOpen = true; S.otherValue = String(p.available) }
  if (p.available === 30 || p.available === 45 || p.available === 15) S.time = { mode: 'chip', chip: p.available, initial: p.available, setAt: now() }
  if (S.time?.mode === 'chip') { S.otherOpen = false; S.otherValue = '' }
  resetEstimates(p.override)
  S.changed = {}
  syncVerdicts()
  S.homeScroll = 0
  if (location.hash && location.hash !== '#/') location.hash = '#/'
  else render()
}
document.addEventListener('click', (e) => {
  const tog = e.target.closest('#demo-toggle')
  if (tog) {
    const d = $('#demo'); d.hidden = !d.hidden
    tog.setAttribute('aria-expanded', String(!d.hidden)); renderDemo(); return
  }
  const b = e.target.closest('[data-demo]')
  if (!b || b.tagName === 'INPUT') return
  const a = b.dataset.demo
  if (a === 'preset') applyPreset(b.dataset.p)
  else if (a === 'settime') { S.day = Number($('#demo-day').value); const m = C.toMinutes($('#demo-time').value); if (m !== null) S.minutes = m; if (S.time && S.time.mode !== 'class') S.time.setAt = now(); syncVerdicts(); render() }
  else if (a === 'run') S.running = !S.running
  else if (a === 'speed') S.speed = Number(b.dataset.s)
  else if (a === 'reset') { if (S.preset) applyPreset(S.preset) }
  else if (a === 'age') { const id = $('#demo-svc').value, n = Number($('#demo-age').value); if (Number.isFinite(n) && n >= 0) { S.est[id].updatedAt = now() - n; render() } }
  else if (a === 'clear') { S.saved = []; store.set('saved', []); store.set('reports', []); settings.lang = 'en'; settings.campus = 'SGW'; store.set('settings', settings); render() }
  renderDemo()
  $(`[data-demo="${a}"]${b.dataset.p ? `[data-p="${b.dataset.p}"]` : ''}${b.dataset.s ? `[data-s="${b.dataset.s}"]` : ''}`)?.focus()
})
document.addEventListener('change', (e) => {
  const a = e.target.dataset?.demo
  if (a === 'err') S.forceError = e.target.checked
  if (a === 'repfail') S.forceReportFail = e.target.checked
})

// ---------- clock ----------
function onMinute() {
  if (now() - S.lastUpdate >= 3) refresh(true)
  else { checkChanges(true); render() }
}
setInterval(() => {
  if (!S.running || !D) return
  const before = now()
  S.minutes = Math.min(1439, S.minutes + S.speed / 60)
  if (now() !== before) onMinute()
}, 1000)

// ---------- boot ----------
async function boot() {
  const get = (f) => fetch(`data/${f}`).then((r) => { if (!r.ok) throw new Error(f); return r.json() })
  const [services, buildings, walking, shuttle] = await Promise.all(['services.json', 'buildings.json', 'walking_times.json', 'shuttle_simulated.json'].map(get))
  D = { services, buildings, shuttle }
  walk = C.makeWalk(walking.pairs)
  const params = new URLSearchParams(location.search)
  const p = (params.get('preset') || '').toUpperCase()
  if (params.get('paused') === '1') S.running = false
  if (PRESETS[p]) {
    applyPreset(p)
    history.replaceState(null, '', location.pathname + (S.running ? '' : '?paused=1') + location.hash)
  } else {
    S.minutes = 780
    resetEstimates()
    syncVerdicts()
  }
  onRoute()
}
boot().catch((err) => {
  main().innerHTML = `<div class="pad errbox" role="alert">Couldn't load the sample data. Start the site with a local server (see README). <br><small>${esc(err.message)}</small></div>`
})
