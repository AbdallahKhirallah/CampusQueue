import { buildingById } from '../data/buildings'
import type { Building, Service } from '../data/types'
import type { T } from './i18n'

/** Numbered text walking directions with floors (shown under the map; works without seeing the map). */
export function directions(
  service: Service,
  from: Building | null,
  fromFloor: number,
  walkMin: number | null,
  t: T,
): string[] {
  const target = buildingById(service.building)
  const tName = target?.name ?? service.location
  if (!from) return [t('enterWhere')]
  if (from.campus !== service.campus) return [t('otherCampusDir', { s: service.name, c: service.campus === 'LOY' ? 'Loyola' : 'SGW' })]
  const floorText = service.floor === 0 ? t('dirGround') : t('dirFloor', { n: service.floor })
  const steps: string[] = []
  if (from.id === service.building) {
    steps.push(t('dirSame', { b: from.name, s: service.name }))
    steps.push(t('dirEnter', { b: tName, s: service.name, f: floorText }))
    return steps
  }
  if (fromFloor > 0) steps.push(t('dirStairs', { n: fromFloor, b: from.name }))
  steps.push(t('dirLeave', { b: from.name }))
  steps.push(walkMin === null ? `${t('dirWalk', { b: tName, n: '?' })} (${t('noRoute')})` : t('dirWalk', { b: tName, n: walkMin }))
  steps.push(t('dirEnter', { b: tName, s: service.name, f: floorText }))
  return steps
}
