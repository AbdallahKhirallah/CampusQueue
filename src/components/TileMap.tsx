import { LocateFixed, Minus, Plus } from 'lucide-react'
import { useEffect, useRef, useState, type ReactNode } from 'react'
import type { LatLng } from '../data/types'
import { project, TILE, unproject } from '../lib/geo'

export interface MapMarker {
  id: string
  pos: LatLng
  /** Where the element is anchored on the point. Pins use 'bottom', dots use 'center'. */
  anchor?: 'bottom' | 'center'
  z?: number
  node: ReactNode
}

interface Props {
  center: LatLng
  zoom: number
  markers?: MapMarker[]
  path?: LatLng[]
  minZoom?: number
  maxZoom?: number
  /** Extra bottom space so controls clear floating UI (e.g. the bottom nav). */
  bottomInset?: number
  className?: string
  zoomLabels?: { in: string; out: string; recenter: string }
}

// Standard OpenStreetMap tiles (no API key). Fine for a class prototype; heavy use needs another provider.
const tileUrl = (z: number, x: number, y: number) => `https://tile.openstreetmap.org/${z}/${x}/${y}.png`

/**
 * Minimal slippy map: raster tiles + absolutely positioned markers, drag to pan, +/- to zoom.
 * Remount it (via `key`) to jump to a new center.
 */
export function TileMap({
  center,
  zoom: initialZoom,
  markers = [],
  path,
  minZoom = 11,
  maxZoom = 19,
  bottomInset = 0,
  className = '',
  zoomLabels = { in: 'Zoom in', out: 'Zoom out', recenter: 'Recenter' },
}: Props) {
  const ref = useRef<HTMLDivElement>(null)
  const [size, setSize] = useState({ w: 0, h: 0 })
  const [view, setView] = useState(() => ({ zoom: initialZoom, ...project(center, initialZoom) }))
  const drag = useRef<{ x: number; y: number; cx: number; cy: number; moved: boolean } | null>(null)
  const suppressClick = useRef(false)

  useEffect(() => {
    const el = ref.current
    if (!el) return
    const ro = new ResizeObserver(([e]) => setSize({ w: e.contentRect.width, h: e.contentRect.height }))
    ro.observe(el)
    return () => ro.disconnect()
  }, [])

  const onPointerDown = (e: React.PointerEvent) => {
    if (e.button !== 0) return
    drag.current = { x: e.clientX, y: e.clientY, cx: view.x, cy: view.y, moved: false }
    suppressClick.current = false
    const move = (ev: PointerEvent) => {
      const d = drag.current
      if (!d) return
      const dx = ev.clientX - d.x
      const dy = ev.clientY - d.y
      if (Math.abs(dx) + Math.abs(dy) > 6) d.moved = true
      setView((v) => ({ ...v, x: d.cx - dx, y: d.cy - dy }))
    }
    const up = () => {
      suppressClick.current = !!drag.current?.moved
      drag.current = null
      window.removeEventListener('pointermove', move)
      window.removeEventListener('pointerup', up)
    }
    window.addEventListener('pointermove', move)
    window.addEventListener('pointerup', up)
  }

  const zoomBy = (delta: number) =>
    setView((v) => {
      const zoom = Math.min(maxZoom, Math.max(minZoom, v.zoom + delta))
      return { zoom, ...project(unproject(v.x, v.y, v.zoom), zoom) }
    })

  const left = view.x - size.w / 2
  const top = view.y - size.h / 2
  const n = 2 ** view.zoom
  const tiles: { key: string; x: number; y: number; url: string }[] = []
  if (size.w) {
    for (let tx = Math.floor(left / TILE); tx <= Math.floor((left + size.w) / TILE); tx++) {
      for (let ty = Math.floor(top / TILE); ty <= Math.floor((top + size.h) / TILE); ty++) {
        if (ty < 0 || ty >= n) continue
        const wx = ((tx % n) + n) % n
        tiles.push({ key: `${view.zoom}/${tx}/${ty}`, x: tx * TILE - left, y: ty * TILE - top, url: tileUrl(view.zoom, wx, ty) })
      }
    }
  }
  const toScreen = (p: LatLng) => {
    const w = project(p, view.zoom)
    return { x: w.x - left, y: w.y - top }
  }

  return (
    <div
      ref={ref}
      onPointerDown={onPointerDown}
      onClickCapture={(e) => {
        if (suppressClick.current) {
          e.stopPropagation()
          suppressClick.current = false
        }
      }}
      className={`relative touch-none overflow-hidden bg-[#f2efe9] select-none ${className}`}
    >
      {tiles.map((t) => (
        <img
          key={t.key}
          src={t.url}
          alt=""
          draggable={false}
          referrerPolicy="strict-origin-when-cross-origin"
          className="pointer-events-none absolute max-w-none"
          style={{ left: t.x, top: t.y, width: TILE, height: TILE }}
        />
      ))}

      {path && size.w > 0 && (
        <svg className="pointer-events-none absolute inset-0 h-full w-full">
          <polyline
            points={path.map((p) => { const s = toScreen(p); return `${s.x},${s.y}` }).join(' ')}
            fill="none"
            stroke="#912338"
            strokeOpacity={0.55}
            strokeWidth={5}
            strokeLinecap="round"
            strokeLinejoin="round"
            strokeDasharray="2 9"
          />
        </svg>
      )}

      {size.w > 0 &&
        markers.map((m) => {
          const s = toScreen(m.pos)
          return (
            <div
              key={m.id}
              className="absolute"
              style={{
                left: s.x,
                top: s.y,
                zIndex: m.z ?? 1,
                transform: m.anchor === 'center' ? 'translate(-50%,-50%)' : 'translate(-50%,-100%)',
              }}
            >
              {m.node}
            </div>
          )
        })}

      <div className="absolute right-3 z-10 flex flex-col overflow-hidden rounded-xl bg-white shadow-md" style={{ bottom: 12 + bottomInset }}>
        <button
          aria-label={zoomLabels.recenter}
          onClick={() => setView({ zoom: initialZoom, ...project(center, initialZoom) })}
          className="p-2 text-brand-tab active:bg-neutral-100"
        >
          <LocateFixed size={20} />
        </button>
        <div className="h-px bg-neutral-200" />
        <button aria-label={zoomLabels.in} onClick={() => zoomBy(1)} className="p-2 text-neutral-700 active:bg-neutral-100">
          <Plus size={20} />
        </button>
        <div className="h-px bg-neutral-200" />
        <button aria-label={zoomLabels.out} onClick={() => zoomBy(-1)} className="p-2 text-neutral-700 active:bg-neutral-100">
          <Minus size={20} />
        </button>
      </div>
      <div className="pointer-events-none absolute left-1.5 z-10 rounded bg-white/75 px-1 text-[9px] text-neutral-600" style={{ bottom: 4 + bottomInset }}>
        © OpenStreetMap contributors
      </div>
    </div>
  )
}
