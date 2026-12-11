import { describe, expect, it } from 'vitest'
import { parseSettings, toSearch, type PlanSettings } from './settingsUrl'

const defaults: PlanSettings = { year: 2027, vacationDays: 5, workDays: [1, 2, 3, 4, 5] }
const years = [2026, 2027, 2028]

describe('settingsUrl', () => {
  it('ida y vuelta conserva los valores', () => {
    const s: PlanSettings = { year: 2028, vacationDays: 12, workDays: [1, 2, 3, 4, 5, 6] }
    expect(toSearch(s)).toBe('year=2028&days=12&work=123456')
    expect(parseSettings(toSearch(s), defaults, years)).toEqual(s)
  })

  it('ordena los días laborales al serializar', () => {
    expect(toSearch({ ...defaults, workDays: [5, 0, 3] })).toContain('work=035')
  })

  it('sin parámetros devuelve los defectos', () => {
    expect(parseSettings('', defaults, years)).toEqual(defaults)
  })

  it('cada campo inválido cae al defecto sin afectar a los demás', () => {
    expect(parseSettings('year=1999&days=8&work=12', defaults, years)).toEqual({
      year: 2027,
      vacationDays: 8,
      workDays: [1, 2],
    })
    for (const days of ['0', '31', '2.5', 'abc', '']) {
      expect(parseSettings(`days=${days}`, defaults, years).vacationDays).toBe(5)
    }
    for (const work of ['', '9', '1a', '-1']) {
      expect(parseSettings(`work=${work}`, defaults, years).workDays).toEqual([1, 2, 3, 4, 5])
    }
  })

  it('ignora días laborales repetidos', () => {
    expect(parseSettings('work=1122', defaults, years).workDays).toEqual([1, 2])
  })
})
