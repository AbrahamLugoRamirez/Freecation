import { describe, expect, it } from 'vitest'
import { makeDate } from './dates'
import type { VacationWindow } from './optimizer'
import { planSummary } from './summary'

const window: VacationWindow = {
  offStart: makeDate(2026, 3, 2),
  offEnd: makeDate(2026, 3, 12),
  vacationStart: makeDate(2026, 3, 6),
  vacationEnd: makeDate(2026, 3, 10),
  totalDays: 11,
  vacationDays: 3,
  freeDays: 8,
  holidays: [
    { date: makeDate(2026, 3, 2), name: 'Jueves Santo' },
    { date: makeDate(2026, 3, 3), name: 'Viernes Santo' },
  ],
  efficiency: 11 / 3,
}

describe('planSummary', () => {
  it('incluye rango, días libres, días a pedir y festivos', () => {
    const lines = planSummary(window).split('\n')
    expect(lines).toHaveLength(3)
    expect(lines[0]).toMatch(/^🌴 .*2.*abr.* → .*12.*abr.*2026: 11 días libres$/)
    expect(lines[1]).toMatch(/^Pido 3 días de vacaciones, del .*6.* al .*10.*\.$/)
    expect(lines[2]).toBe('Festivos: Jueves Santo, Viernes Santo.')
  })

  it('omite la línea de festivos si no hay ninguno', () => {
    expect(planSummary({ ...window, holidays: [] }).split('\n')).toHaveLength(2)
  })
})
