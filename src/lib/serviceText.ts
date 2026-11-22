import type { Evaluation } from './estimate'
import type { Lang, T } from './i18n'
import { dayName, formatClock } from './time'

export const opensText = (ev: Evaluation, t: T, lang: Lang) => {
  if (ev.open.open || !ev.open.opensAt) return ''
  const { dayOffset, day, minutes } = ev.open.opensAt
  const time = formatClock(minutes, lang)
  if (dayOffset === 0) return t('opensAt', { t: time })
  return t('opensOn', { d: dayOffset === 1 ? t('tomorrow') : dayName(day, lang), t: time })
}

/** "Open · Worst case 20 min" / "Closed · Open at 2 pm" */
export const statusLine = (ev: Evaluation, t: T, lang: Lang) =>
  ev.open.open
    ? `${t('open')} · ${t('worstCase', { n: ev.worst })}`
    : `${t('closed')} · ${opensText(ev, t, lang)}`
