import type { Service } from '../data/types'
import type { Evaluation } from './estimate'
import type { Lang, T } from './i18n'
import { dayName, formatClock, openState, type OpenState } from './time'

export const opensText = (st: OpenState, t: T, lang: Lang) => {
  if (st.open || !st.opensAt) return ''
  const { dayOffset, day, minutes } = st.opensAt
  const time = formatClock(minutes, lang)
  if (dayOffset === 0) return t('opensAt', { t: time })
  return t('opensOn', { d: dayOffset === 1 ? t('tomorrow') : dayName(day, lang), t: time })
}

export const campusName = (c: Service['campus']) => (c === 'LOY' ? 'Loyola' : 'SGW')

/** "● Open · worst case 20 min" / "○ Closed · Open at 2 pm" / "Loyola · needs the shuttle …" */
export const statusLine = (service: Service, ev: Evaluation, now: Date, t: T, lang: Lang) => {
  if (ev.otherCampus) return t('needsShuttle', { c: campusName(service.campus) })
  const st = openState(service, now)
  const openPart = st.open ? `● ${t('open')}` : `○ ${t('closed')}${st.opensAt ? ` · ${opensText(st, t, lang)}` : ''}`
  if (ev.noRoute) return `${openPart} · ${t('noRoute')}`
  return `${openPart} · ${t('worstCase', { n: ev.worst })}`
}

/** R1-02: source of the wait estimate, labelled as simulated. */
export const sourceText = (service: Service, t: T) =>
  service.estimate.source === 'Posted by staff' ? t('sourceStaff') : t('sourceAI')
