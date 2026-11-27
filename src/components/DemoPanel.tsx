import { Collapsible } from './Collapsible'
import { PRESETS, ACTIVE_PRESET_KEY } from '../lib/presets'
import { CLOCK_PAUSED } from '../lib/time'
import { useApp } from '../state/context'

/** Demo controls for testers (spec Section 4). Presets reload the page with ?preset=…&paused=1. */
export function DemoPanel() {
  const { t, demo, setDemo, setEstimateAge, estimateAge } = useApp()
  const go = (key: string | null) => {
    const url = new URL(window.location.href)
    url.search = key ? `?preset=${key}&paused=1` : ''
    url.hash = ''
    window.location.href = url.toString()
  }
  const stale = estimateAge('timhortons') > 60
  const box = 'flex min-h-11 items-center gap-3 text-[15px]'
  return (
    <div className="rounded-xl border border-dashed border-neutral-400 px-4">
      <Collapsible title={t('demoControls')}>
        <label className="block text-sm font-medium" htmlFor="demo-preset">Scenario</label>
        <select
          id="demo-preset"
          value={ACTIVE_PRESET_KEY ?? ''}
          onChange={(e) => go(e.target.value || null)}
          className="mt-1 min-h-11 w-full rounded-lg border border-neutral-300 bg-white px-2 text-[15px]"
        >
          <option value="">Live clock (no scenario)</option>
          {Object.entries(PRESETS).map(([k, p]) => <option key={k} value={k}>{p.label}</option>)}
        </select>
        <p className="mt-1 text-sm text-neutral-600">{CLOCK_PAUSED ? 'Clock paused.' : 'Clock running.'} Add &speed=10 to the address to run it faster.</p>
        <label className={box}>
          <input type="checkbox" className="h-5 w-5" checked={demo.forceLoadError} onChange={(e) => setDemo({ forceLoadError: e.target.checked })} />
          Make the next Refresh fail (M12)
        </label>
        <label className={box}>
          <input type="checkbox" className="h-5 w-5" checked={demo.forceReportFail} onChange={(e) => setDemo({ forceReportFail: e.target.checked })} />
          Make the next report fail (M19)
        </label>
        <label className={box}>
          <input type="checkbox" className="h-5 w-5" checked={stale} onChange={(e) => setEstimateAge('timhortons', e.target.checked ? 75 : 8)} />
          Tim Hortons estimate is 75 min old (M14)
        </label>
      </Collapsible>
    </div>
  )
}
