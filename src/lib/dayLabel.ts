import { formatLong } from './dates'
import type { DayClassifier, VacationWindow } from './optimizer'

/** Texto accesible de un día: la fecha más su estado, para no depender solo del color. */
export function dayLabel(date: Date, classifier: DayClassifier, selected?: VacationWindow): string {
  const holiday = classifier.holidayName(date)
  const free = classifier.isFree(date)
  const inOff = selected && date >= selected.offStart && date <= selected.offEnd

  const status = holiday
    ? `festivo, ${holiday}`
    : inOff && !free
      ? 'día de vacaciones'
      : free
        ? 'no laboral'
        : ''
  return [formatLong(date), status].filter(Boolean).join(', ')
}
