import { formatLong, formatShort } from './dates'
import type { VacationWindow } from './optimizer'

/** Resumen en texto plano de una ventana, listo para pegar en un chat. */
export function planSummary(w: VacationWindow): string {
  const lines = [
    `🌴 ${formatShort(w.offStart)} → ${formatLong(w.offEnd)}: ${w.totalDays} días libres`,
    `Pido ${w.vacationDays} días de vacaciones, del ${formatShort(w.vacationStart)} al ${formatShort(w.vacationEnd)}.`,
  ]
  if (w.holidays.length > 0) lines.push(`Festivos: ${w.holidays.map((h) => h.name).join(', ')}.`)
  return lines.join('\n')
}
