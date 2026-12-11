import type { DayClassifier, VacationWindow } from '../lib/optimizer'

/** Clases de color de un día según si es festivo, libre o parte del bloque seleccionado. */
export function dayStyle(date: Date, classifier: DayClassifier, selected?: VacationWindow): string {
  const holiday = classifier.holidayName(date)
  const free = classifier.isFree(date)
  const inOff = selected && date >= selected.offStart && date <= selected.offEnd

  if (inOff && !free) return 'bg-emerald-600 font-semibold text-white'
  if (inOff) return holiday ? 'bg-emerald-200 dark:bg-emerald-900 font-semibold underline text-rose-700 dark:text-rose-400' : 'bg-emerald-200 dark:bg-emerald-900 text-emerald-900 dark:text-emerald-100'
  if (holiday) return 'bg-rose-100 dark:bg-rose-950 font-semibold underline text-rose-700 dark:text-rose-400'
  if (free) return 'bg-slate-100 dark:bg-neutral-800 text-slate-600 dark:text-neutral-400'
  return 'text-slate-700 dark:text-neutral-200'
}

export const LEGEND = [
  ['bg-emerald-600', 'Vacaciones'],
  ['bg-emerald-200 dark:bg-emerald-900', 'Descanso gratis'],
  ['bg-rose-100 dark:bg-rose-950', 'Festivo (subrayado)'],
  ['bg-slate-100 dark:bg-neutral-800', 'No laboral'],
]
