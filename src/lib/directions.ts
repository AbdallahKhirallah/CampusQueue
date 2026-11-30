import { buildingById } from '../data/buildings'
import type { Building, Service } from '../data/types'
import type { T } from './i18n'

type Nm = (x: { name: string; nameFr?: string }) => string

/** Numbered text walking directions with floors (shown under the map; works without seeing the map). */
export function directions(
  service: Service,
  from: Building | null,
  fromFloor: number,
  walkMin: number | null,
  t: T,
  nm: Nm = (x) => x.name,
): string[] {
  const target = buildingById(service.building)
  const tName = target ? nm(target) : service.location
  if (!from) return [t('enterWhere')]
  if (from.campus !== service.campus) return [t('otherCampusDir', { s: nm(service), c: service.campus === 'LOY' ? 'Loyola' : 'SGW' })]
  const floorText = service.floor === 0 ? t('dirGround') : t('dirFloor', { n: service.floor })
  const steps: string[] = []
  if (from.id === service.building) {
    steps.push(t('dirSame', { b: nm(from), s: nm(service) }))
    steps.push(t('dirEnter', { b: tName, s: nm(service), f: floorText }))
    return steps
  }
  if (fromFloor > 0) steps.push(t('dirStairs', { n: fromFloor, b: nm(from) }))
  steps.push(t('dirLeave', { b: nm(from) }))
  steps.push(walkMin === null ? `${t('dirWalk', { b: tName, n: '?' })} (${t('noRoute')})` : t('dirWalk', { b: tName, n: walkMin }))
  steps.push(t('dirEnter', { b: tName, s: nm(service), f: floorText }))
  return steps
}

/** Directions to a building chosen as the Maps destination (no service, so no verdict). */
export function directionsToBuilding(
  target: { name: string; nameFr?: string; campus: string },
  targetId: string,
  from: Building | null,
  fromFloor: number,
  walkMin: number | null,
  t: T,
  nm: Nm = (x) => x.name,
): string[] {
  if (!from) return [t('enterWhere')]
  if (from.campus !== target.campus) return [t('otherCampusBuilding', { b: nm(target), c: target.campus === 'LOY' ? 'Loyola' : 'SGW' })]
  if (from.id === targetId) return [t('dirAlreadyIn', { b: nm(target) })]
  const steps: string[] = []
  if (fromFloor > 0) steps.push(t('dirStairs', { n: fromFloor, b: nm(from) }))
  steps.push(t('dirLeave', { b: nm(from) }))
  steps.push(walkMin === null ? t('dirWalkNoTime', { b: nm(target) }) : t('dirWalk', { b: nm(target), n: walkMin }))
  steps.push(t('dirArrive', { b: nm(target) }))
  return steps
}
