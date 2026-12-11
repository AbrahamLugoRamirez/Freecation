import { describe, expect, it } from 'vitest'
import { addDays, makeDate } from './dates'
import { createClassifier, findBestWindows, windowFrom, type VacationWindow } from './optimizer'
import { planYear, type YearPlanInput } from './yearPlan'

const base: YearPlanInput = {
  year: 2026,
  vacationDays: 8,
  workDays: [1, 2, 3, 4, 5],
  minDate: makeDate(2026, 0, 1),
  minBlock: 6,
}

const overlap = (a: VacationWindow, b: VacationWindow) => a.offStart <= b.offEnd && b.offStart <= a.offEnd

describe('planYear', () => {
  it('reparte exactamente los días pedidos en bloques ordenados y sin solaparse', () => {
    const plan = planYear(base)!
    expect(plan.windows.reduce((sum, w) => sum + w.vacationDays, 0)).toBe(8)
    expect(plan.totalDays).toBe(plan.windows.reduce((sum, w) => sum + w.totalDays, 0))
    for (let i = 1; i < plan.windows.length; i++) {
      expect(plan.windows[i - 1].offEnd < plan.windows[i].offStart).toBe(true)
      expect(overlap(plan.windows[i - 1], plan.windows[i])).toBe(false)
    }
  })

  it('nunca es peor que el mejor bloque único', () => {
    const [single] = findBestWindows({ ...base, limit: 1 })
    expect(planYear(base)!.totalDays).toBeGreaterThanOrEqual(single.totalDays)
  })

  it('con minBlock incluye un bloque de al menos esos días hábiles seguidos', () => {
    const plan = planYear({ ...base, vacationDays: 10 })!
    expect(plan.windows.some((w) => w.vacationDays >= 6)).toBe(true)
  })

  it('la regla del bloque largo no aplica si el total es menor que minBlock', () => {
    expect(planYear({ ...base, vacationDays: 3 })).not.toBeNull()
  })

  it('con 1 día devuelve un único bloque', () => {
    expect(planYear({ ...base, vacationDays: 1, minBlock: 0 })!.windows).toHaveLength(1)
  })

  it('coincide con la búsqueda exhaustiva para 2 días', () => {
    const input: YearPlanInput = { ...base, vacationDays: 2, minBlock: 0 }
    const classifier = createClassifier([2025, 2026, 2027, 2028], input.workDays)
    const make = (k: number) => {
      const out: VacationWindow[] = []
      for (let d = input.minDate; d <= makeDate(2026, 11, 31); d = addDays(d, 1)) {
        if (!classifier.isFree(d)) {
          const w = windowFrom(d, k, classifier, input.minDate)
          if (w.vacationEnd <= makeDate(2026, 11, 31)) out.push(w)
        }
      }
      return out
    }
    const ones = make(1)
    let best = Math.max(...make(2).map((w) => w.totalDays))
    for (const a of ones) for (const b of ones) if (!overlap(a, b)) best = Math.max(best, a.totalDays + b.totalDays)
    expect(planYear(input)!.totalDays).toBe(best)
  })

  it('devuelve null sin días a repartir, sin días laborales o sin fechas disponibles', () => {
    expect(planYear({ ...base, vacationDays: 0 })).toBeNull()
    expect(planYear({ ...base, workDays: [] })).toBeNull()
    expect(planYear({ ...base, minDate: makeDate(2027, 0, 1) })).toBeNull()
  })

  it('un bloque que termina en diciembre puede extenderse al año siguiente', () => {
    const plan = planYear({ ...base, vacationDays: 3, minBlock: 0, minDate: makeDate(2026, 11, 28) })!
    expect(plan.windows[0].offEnd >= makeDate(2026, 11, 31)).toBe(true)
  })
})
