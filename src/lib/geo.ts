import type { LatLng } from '../data/types'

export const distanceMeters = (a: LatLng, b: LatLng) => {
  const R = 6371000
  const rad = Math.PI / 180
  const dLat = (b.lat - a.lat) * rad
  const dLng = (b.lng - a.lng) * rad
  const h =
    Math.sin(dLat / 2) ** 2 + Math.cos(a.lat * rad) * Math.cos(b.lat * rad) * Math.sin(dLng / 2) ** 2
  return 2 * R * Math.asin(Math.sqrt(h))
}

/** Walking estimate: ~70 m/min plus a minute for doors, stairs and elevators. */
export const walkMinutes = (a: LatLng, b: LatLng) =>
  Math.max(1, Math.round(distanceMeters(a, b) / 70 + 1))

export const TILE = 256

/** Web-Mercator projection to world pixel coordinates at a zoom level. */
export const project = ({ lat, lng }: LatLng, zoom: number) => {
  const scale = TILE * 2 ** zoom
  const s = Math.sin((lat * Math.PI) / 180)
  return {
    x: ((lng + 180) / 360) * scale,
    y: (0.5 - Math.log((1 + s) / (1 - s)) / (4 * Math.PI)) * scale,
  }
}

export const unproject = (x: number, y: number, zoom: number): LatLng => {
  const scale = TILE * 2 ** zoom
  const n = Math.PI - (2 * Math.PI * y) / scale
  return {
    lng: (x / scale) * 360 - 180,
    lat: (180 / Math.PI) * Math.atan(0.5 * (Math.exp(n) - Math.exp(-n))),
  }
}

/** Point a fraction `t` (0–1) of the way along a polyline. */
export const alongPath = (path: LatLng[], t: number): LatLng => {
  const segs = path.slice(1).map((p, i) => distanceMeters(path[i], p))
  const total = segs.reduce((a, b) => a + b, 0)
  let target = Math.min(Math.max(t, 0), 1) * total
  for (let i = 0; i < segs.length; i++) {
    if (target <= segs[i]) {
      const f = segs[i] ? target / segs[i] : 0
      return {
        lat: path[i].lat + (path[i + 1].lat - path[i].lat) * f,
        lng: path[i].lng + (path[i + 1].lng - path[i].lng) * f,
      }
    }
    target -= segs[i]
  }
  return path[path.length - 1]
}
