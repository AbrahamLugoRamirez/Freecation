import { describe, expect, it } from 'vitest'
import { diffDays, makeDate, toKey } from './dates'
import { createClassifier, findBestWindows, type OptimizerInput } from './optimizer'

const LUN_A_VIE = [1, 2, 3, 4, 5]
const base: OptimizerInput = {
  year: 2026,
  vacationDays: 3,
  workDays: LUN_A_VIE,
  minDate: makeDate(2026, 0, 1),
  limit: 5,
}

describe('createClassifier', () => {
  const c = createClassifier([2026], LUN_A_VIE)

  it('fines de semana y festivos son libres; días normales no', () => {
    expect(c.isFree(makeDate(2026, 5, 6))).toBe(true) // sábado
    expect(c.isFree(makeDate(2026, 5, 7))).toBe(true) // domingo
    expect(c.isFree(makeDate(2026, 11, 25))).toBe(true) // Navidad (viernes)
    expect(c.isFree(makeDate(2026, 5, 9))).toBe(false) // martes normal
  })

  it('holidayName devuelve el nombre o undefined', () => {
    expect(c.holidayName(makeDate(2026, 11, 25))).toBe('Navidad')
    expect(c.holidayName(makeDate(2026, 5, 9))).toBeUndefined()
  })

  it('respeta una semana laboral distinta (sábado laboral)', () => {
    const conSabado = createClassifier([2026], [1, 2, 3, 4, 5, 6])
    expect(conSabado.isFree(makeDate(2026, 5, 6))).toBe(false)
  })
})

describe('findBestWindows', () => {
  it('devuelve [] con 0 días de vacaciones o sin días laborales', () => {
    expect(findBestWindows({ ...base, vacationDays: 0 })).toEqual([])
    expect(findBestWindows({ ...base, workDays: [] })).toEqual([])
  })

  it('respeta el límite y ordena de mejor a peor', () => {
    const res = findBestWindows(base)
    expect(res).toHaveLength(5)
    for (let i = 1; i < res.length; i++) {
      expect(res[i - 1].totalDays).toBeGreaterThanOrEqual(res[i].totalDays)
    }
  })

  it('los bloques devueltos no se superponen', () => {
    const res = findBestWindows({ ...base, limit: 10 })
    for (let i = 0; i < res.length; i++) {
      for (let j = i + 1; j < res.length; j++) {
        expect(res[i].offStart <= res[j].offEnd && res[j].offStart <= res[i].offEnd).toBe(false)
      }
    }
  })

  it('la mejor ventana 2026 con 3 días aprovecha Semana Santa', () => {
    const [best] = findBestWindows(base)
    // Jueves y Viernes Santo (2 y 3 de abril): pidiendo 3 días se enlaza con 2 fines de semana
    expect(best.holidays.map((h) => h.name)).toEqual(expect.arrayContaining(['Jueves Santo', 'Viernes Santo']))
    expect(best.totalDays).toBe(diffDays(best.offStart, best.offEnd) + 1)
    expect(best.freeDays).toBe(best.totalDays - 3)
    expect(best.efficiency).toBeCloseTo(best.totalDays / 3)
  })

  it('cada ventana gasta exactamente los días pedidos y empieza en día hábil', () => {
    const classifier = createClassifier([2025, 2026, 2027], LUN_A_VIE)
    for (const w of findBestWindows({ ...base, vacationDays: 5, limit: 10 })) {
      let used = 0
      for (let d = w.vacationStart; d <= w.vacationEnd; d = new Date(d.getTime() + 86400000)) {
        if (!classifier.isFree(d)) used++
      }
      expect(used).toBe(5)
      expect(classifier.isFree(w.vacationStart)).toBe(false)
      expect(w.offStart <= w.vacationStart && w.vacationEnd <= w.offEnd).toBe(true)
    }
  })

  it('no sugiere fechas anteriores a minDate', () => {
    const minDate = makeDate(2026, 6, 1)
    const res = findBestWindows({ ...base, minDate, limit: 20 })
    expect(res.length).toBeGreaterThan(0)
    for (const w of res) expect(w.offStart >= minDate, toKey(w.offStart)).toBe(true)
  })

  it('con minDate posterior al año no hay resultados', () => {
    expect(findBestWindows({ ...base, minDate: makeDate(2027, 0, 1) })).toEqual([])
  })

  it('el desempate prefiere más festivos y luego la fecha más próxima', () => {
    const res = findBestWindows({ ...base, limit: 50 })
    for (let i = 1; i < res.length; i++) {
      const a = res[i - 1]
      const b = res[i]
      if (a.totalDays === b.totalDays && a.holidays.length === b.holidays.length) {
        expect(a.offStart.getTime()).toBeLessThan(b.offStart.getTime())
      }
    }
  })
})
