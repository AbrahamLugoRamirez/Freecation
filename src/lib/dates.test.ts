import { describe, expect, it, vi } from 'vitest'
import { addDays, diffDays, formatLong, formatShort, makeDate, today, toKey } from './dates'

describe('dates', () => {
  it('suma días cruzando mes y año', () => {
    expect(toKey(addDays(makeDate(2026, 11, 31), 1))).toBe('2027-01-01')
    expect(toKey(addDays(makeDate(2026, 2, 1), -1))).toBe('2026-02-28')
  })

  it('calcula la diferencia en días, también negativa', () => {
    expect(diffDays(makeDate(2026, 0, 1), makeDate(2026, 0, 11))).toBe(10)
    expect(diffDays(makeDate(2026, 0, 11), makeDate(2026, 0, 1))).toBe(-10)
  })

  it('toKey formatea YYYY-MM-DD', () => {
    expect(toKey(makeDate(2026, 6, 5))).toBe('2026-07-05')
  })

  it('today devuelve la fecha local a medianoche UTC', () => {
    vi.useFakeTimers()
    vi.setSystemTime(new Date(2026, 4, 9, 15, 30))
    expect(toKey(today())).toBe('2026-05-09')
    vi.useRealTimers()
  })

  it('formatea fechas en español', () => {
    const d = makeDate(2026, 11, 25) // viernes
    // Intl puede variar en puntuación según la versión de ICU: se valida el contenido, no el formato exacto
    expect(formatLong(d)).toMatch(/^Vie.*25.*dic.*2026$/)
    expect(formatShort(d)).toMatch(/^Vie.*25.*dic$/)
  })
})
