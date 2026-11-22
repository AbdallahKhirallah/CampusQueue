import { useCallback, useEffect, useMemo, useRef, useState, type ReactNode } from 'react'
import { buildingById, DEFAULT_ROUTE } from '../data/buildings'
import { SERVICES } from '../data/services'
import type { Campus, Service } from '../data/types'
import { applyReport, evaluate as evaluateService, modelPrediction, type Prediction } from '../lib/estimate'
import { makeT } from '../lib/i18n'
import { getNow, minutesOfDay } from '../lib/time'
import { AppContext, type AppState, type Availability, type Settings } from './context'
import { load, store } from './storage'

const initialPredictions = (): Record<string, Prediction> => {
  const now = getNow()
  return Object.fromEntries(
    SERVICES.map((s) => {
      const p = modelPrediction(s, now)
      // Pretend the last server sync happened a few minutes ago.
      return [s.id, { ...p, updatedAt: p.updatedAt - (2 + Math.floor(Math.random() * 4)) * 60_000 }]
    }),
  )
}

export function AppProvider({ children }: { children: ReactNode }) {
  const [now, setNow] = useState(getNow)
  const [settings, setSettings] = useState<Settings>(() =>
    load('cq.settings', { lang: 'en', defaultCampus: 'SGW' } as Settings),
  )
  const [campus, setCampus] = useState<Campus>(settings.defaultCampus)
  const [availability, setAvailability] = useState<Availability>({ kind: 'preset', minutes: 30 })
  const [route, setRouteState] = useState(DEFAULT_ROUTE as Record<Campus, { from: string | null; to: string | null }>)
  const [predictions, setPredictions] = useState(initialPredictions)
  const [refreshing, setRefreshing] = useState(false)
  const [saved, setSaved] = useState<string[]>(() => load('cq.saved', []))
  const [toast, setToast] = useState<AppState['toast']>(null)
  const toastTimer = useRef<number | undefined>(undefined)

  // App clock: drives open/closed status and "updated x min ago".
  useEffect(() => {
    const id = window.setInterval(() => setNow(getNow()), 15_000)
    return () => window.clearInterval(id)
  }, [])

  useEffect(() => {
    document.documentElement.lang = settings.lang
  }, [settings.lang])

  const { t, list } = useMemo(() => makeT(settings.lang), [settings.lang])

  const showToast = useCallback((message: string) => {
    window.clearTimeout(toastTimer.current)
    setToast({ id: Date.now(), message })
    toastTimer.current = window.setTimeout(() => setToast(null), 2400)
  }, [])

  const saveSettings = useCallback((s: Settings) => {
    setSettings(s)
    setCampus(s.defaultCampus)
    store('cq.settings', s)
  }, [])

  const availableMinutes =
    availability.kind === 'until'
      ? Math.max(0, Math.floor(availability.at - minutesOfDay(now)))
      : availability.minutes

  const from = buildingById(route[campus].from)
  const to = buildingById(route[campus].to)

  const setRoute = useCallback(
    (which: 'from' | 'to', id: string | null) =>
      setRouteState((r) => ({ ...r, [campus]: { ...r[campus], [which]: id } })),
    [campus],
  )

  const evaluate = useCallback(
    (s: Service) => evaluateService(s, predictions[s.id], availableMinutes, from, to, now),
    [predictions, availableMinutes, from, to, now],
  )

  // Simulated network refresh of wait predictions.
  const refresh = useCallback(() => {
    if (refreshing) return
    setRefreshing(true)
    window.setTimeout(() => {
      const n = getNow()
      setNow(n)
      setPredictions(Object.fromEntries(SERVICES.map((s) => [s.id, modelPrediction(s, n)])))
      setRefreshing(false)
      showToast(makeT(settings.lang).t('refreshed'))
    }, 900)
  }, [refreshing, settings.lang, showToast])

  const reportWait = useCallback((id: string, minutes: number) => {
    const n = getNow()
    setNow(n)
    setPredictions((p) => ({ ...p, [id]: applyReport(p[id], minutes, n) }))
  }, [])

  const toggleSaved = useCallback((id: string) => {
    setSaved((prev) => {
      const next = prev.includes(id) ? prev.filter((x) => x !== id) : [...prev, id]
      store('cq.saved', next)
      return next
    })
  }, [])

  const value: AppState = {
    now,
    settings,
    saveSettings,
    t,
    list,
    campus,
    setCampus,
    availability,
    availableMinutes,
    setAvailability,
    from,
    to,
    setRoute,
    predictions,
    evaluate,
    refreshing,
    refresh,
    reportWait,
    saved,
    toggleSaved,
    toast,
    showToast,
  }

  return <AppContext.Provider value={value}>{children}</AppContext.Provider>
}
