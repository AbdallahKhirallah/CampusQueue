import { useCallback, useEffect, useMemo, useRef, useState, type ReactNode } from 'react'
import { buildingById, DEFAULT_ROUTE } from '../data/buildings'
import { SERVICES } from '../data/services'
import type { Campus, Service } from '../data/types'
import { WALK_PAIRS } from '../data/walking'
import { refreshedWait, evaluate as evaluateService, formatTime, makeWalk } from '../lib/estimate'
import { makeT } from '../lib/i18n'
import { ACTIVE_PRESET } from '../lib/presets'
import { getNow, minutesOfDay, TEST_SESSION } from '../lib/time'
import { AppContext, type AppState, type Availability, type Estimate, type Named, type Settings } from './context'
import { load, store } from './storage'

const walk = makeWalk(WALK_PAIRS)
const MIN = 60_000

const initialEstimates = (now: Date): Record<string, Estimate> =>
  Object.fromEntries(
    SERVICES.map((s) => {
      const ago = ACTIVE_PRESET?.ages?.[s.id] ?? s.estimate.updatedMinutesAgo
      return [s.id, { wait: s.wait, updatedAt: now.getTime() - ago * MIN }]
    }),
  )

type Route = Record<Campus, { from: string | null; to: string | null; floor: number }>
const initialRoute = (): Route => {
  const base: Route = {
    SGW: { ...DEFAULT_ROUTE.SGW, floor: 0 },
    LOY: { ...DEFAULT_ROUTE.LOY, floor: 0 },
  }
  if (ACTIVE_PRESET) return { ...base, SGW: { from: ACTIVE_PRESET.from, to: ACTIVE_PRESET.to, floor: ACTIVE_PRESET.fromFloor } }
  return load('cq.route', base)
}

export function AppProvider({ children }: { children: ReactNode }) {
  const [now, setNow] = useState(getNow)
  const [settings, setSettings] = useState<Settings>(() =>
    load('cq.settings', { lang: 'en', defaultCampus: 'SGW' } as Settings),
  )
  const [campus, setCampusState] = useState<Campus>(ACTIVE_PRESET ? 'SGW' : settings.defaultCampus)
  const [availability, setAvailabilityState] = useState<Availability>(() =>
    ACTIVE_PRESET?.available != null
      ? { kind: [15, 30, 45].includes(ACTIVE_PRESET.available) ? 'preset' : 'duration', minutes: ACTIVE_PRESET.available, setAt: Math.floor(minutesOfDay(getNow())) }
      : { kind: 'none' },
  )
  const [route, setRouteState] = useState<Route>(initialRoute)
  const [estimates, setEstimates] = useState(() => initialEstimates(getNow()))
  const [lastUpdate, setLastUpdate] = useState(getNow)
  const refreshCount = useRef(0)
  const [refreshing, setRefreshing] = useState(false)
  const [changed, setChanged] = useState<Record<string, true>>({})
  const [demo, setDemoState] = useState({ forceLoadError: false, forceReportFail: false })
  const demoRef = useRef(demo)
  useEffect(() => {
    demoRef.current = demo
  }, [demo])
  const [saved, setSaved] = useState<string[]>(() => load('cq.saved', []))
  const [toast, setToast] = useState<AppState['toast']>(null)
  const toastTimer = useRef<number | undefined>(undefined)
  const userChange = useRef(true)
  const prevStatus = useRef<Record<string, string | null>>({})

  // Demo clock: one tick per second (paused presets keep the same time).
  useEffect(() => {
    const id = window.setInterval(() => setNow(getNow()), 1000)
    return () => window.clearInterval(id)
  }, [])

  useEffect(() => {
    document.documentElement.lang = settings.lang
  }, [settings.lang])

  const { t, list } = useMemo(() => makeT(settings.lang), [settings.lang])
  const nm = useCallback(
    (x: Named, short = false) =>
      settings.lang === 'fr'
        ? ((short ? (x.shortNameFr ?? x.shortName) : undefined) ?? x.nameFr ?? x.name)
        : ((short ? x.shortName : undefined) ?? x.name),
    [settings.lang],
  )

  const showToast = useCallback((message: string) => {
    window.clearTimeout(toastTimer.current)
    setToast({ id: Date.now(), message })
    toastTimer.current = window.setTimeout(() => setToast(null), 4000)
  }, [])

  const saveSettings = useCallback((s: Settings) => {
    userChange.current = true
    setSettings(s)
    setCampusState(s.defaultCampus)
    store('cq.settings', s)
  }, [])

  const setCampus = useCallback((c: Campus) => {
    userChange.current = true
    setCampusState(c)
  }, [])

  const nowMin = Math.floor(minutesOfDay(now))
  const availableMinutes =
    availability.kind === 'none'
      ? null
      : availability.kind === 'until'
        ? Math.max(0, availability.at - nowMin)
        : Math.max(0, availability.minutes - (nowMin - availability.setAt))

  const setAvailability = useCallback(
    (a: Availability, announceMinutes?: number) => {
      userChange.current = true
      setAvailabilityState(a)
      if (announceMinutes !== undefined) showToast(makeT(settings.lang).t('timeSet', { n: announceMinutes }))
    },
    [settings.lang, showToast],
  )

  const r = route[campus]
  const from = buildingById(r.from)
  const to = buildingById(r.to)
  const fromFloor = r.floor

  const setRoute = useCallback(
    (which: 'from' | 'to', id: string | null) => {
      userChange.current = true
      setRouteState((prev) => {
        const next = { ...prev, [campus]: { ...prev[campus], [which]: id, ...(which === 'from' ? { floor: 0 } : {}) } }
        store('cq.route', next)
        return next
      })
    },
    [campus],
  )
  const setFromFloor = useCallback(
    (floor: number) => {
      userChange.current = true
      setRouteState((prev) => {
        const next = { ...prev, [campus]: { ...prev[campus], floor } }
        store('cq.route', next)
        return next
      })
    },
    [campus],
  )

  const evaluate = useCallback(
    (s: Service) =>
      evaluateService(s, estimates[s.id].wait, {
        available: availableMinutes,
        from: from ? { building: from.id, floor: fromFloor, campus: from.campus } : null,
        to: to?.id ?? null,
        day: now.getDay(),
        minutes: minutesOfDay(now),
        walk,
        lang: settings.lang,
      }),
    [estimates, availableMinutes, from, fromFloor, to, now, settings.lang],
  )

  const estimateAge = useCallback((id: string) => Math.max(0, Math.floor((now.getTime() - estimates[id].updatedAt) / MIN)), [now, estimates])

  const doRefresh = useCallback(() => {
    const n = getNow()
    refreshCount.current += 1
    setNow(n)
    setEstimates(Object.fromEntries(SERVICES.map((s) => [s.id, { wait: refreshedWait(s.wait, refreshCount.current, TEST_SESSION), updatedAt: n.getTime() }])))
    setLastUpdate(n)
    setChanged({})
  }, [])

  // Manual Refresh / Retry: short simulated network delay (M11), optional forced failure (M12).
  const [loadError, setLoadError] = useState(false)
  const refresh = useCallback(() => {
    if (refreshing) return
    setRefreshing(true)
    setLoadError(false)
    window.setTimeout(() => {
      setRefreshing(false)
      if (demoRef.current.forceLoadError) return setLoadError(true)
      doRefresh()
      showToast(makeT(settings.lang).t('refreshed', { t: formatTime(minutesOfDay(getNow()), settings.lang) }))
    }, 600)
  }, [refreshing, doRefresh, settings.lang, showToast])

  // Auto-update every 3 simulated minutes (spec M29).
  useEffect(() => {
    if (now.getTime() - lastUpdate.getTime() < 3 * MIN) return
    const id = window.setTimeout(doRefresh, 0)
    return () => window.clearTimeout(id)
  }, [now, lastUpdate, doRefresh])

  // Verdict changes that the user did not cause (countdown, auto-update): highlight + announce (M30).
  const statusKey = SERVICES.map((s) => `${s.id}:${evaluate(s).status}`).join(',')
  useEffect(() => {
    const current = Object.fromEntries(SERVICES.map((s) => [s.id, evaluate(s).status]))
    if (userChange.current) {
      userChange.current = false
    } else {
      const msgs: string[] = []
      const hl: Record<string, true> = {}
      for (const s of SERVICES) {
        const old = prevStatus.current[s.id]
        const cur = current[s.id]
        if (old && cur && old !== cur) {
          hl[s.id] = true
          msgs.push(t('verdictChanged', { s: nm(s), a: t(old as 'fits'), b: t(cur) }))
        }
      }
      if (msgs.length) {
        window.setTimeout(() => {
          setChanged((c) => ({ ...c, ...hl }))
          showToast(msgs.join(' '))
        }, 0)
      }
    }
    prevStatus.current = current
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [statusKey])

  const setDemo = useCallback((d: Partial<AppState['demo']>) => setDemoState((p) => ({ ...p, ...d })), [])
  const setEstimateAge = useCallback((id: string, minutes: number) => {
    setEstimates((e) => ({ ...e, [id]: { ...e[id], updatedAt: getNow().getTime() - minutes * MIN } }))
  }, [])

  const toggleSaved = useCallback((id: string) => {
    setSaved((prev) => {
      const next = prev.includes(id) ? prev.filter((x) => x !== id) : [...prev, id]
      store('cq.saved', next)
      return next
    })
  }, [])

  const value: AppState = {
    now, settings, saveSettings, t, list, nm,
    campus, setCampus,
    availability, availableMinutes, setAvailability,
    from, fromFloor, to, setRoute, setFromFloor,
    estimates, estimateAge, lastUpdate, evaluate, changed, refreshing, loadError, refresh,
    demo, setDemo, setEstimateAge,
    saved, toggleSaved,
    toast, showToast,
  }

  return <AppContext.Provider value={value}>{children}</AppContext.Provider>
}
