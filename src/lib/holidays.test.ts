import { describe, expect, it } from 'vitest'
import { makeDate, toKey } from './dates'
import { colombianHolidays, easterSunday, holidayMap } from './holidays'

describe('easterSunday', () => {
  it.each([
    [2000, '2000-04-23'],
    [2024, '2024-03-31'],
    [2025, '2025-04-20'],
    [2026, '2026-04-05'],
    [2027, '2027-03-28'],
    [2038, '2038-04-25'], // extremo tardío del rango
  ])('%i -> %s', (year, expected) => {
    expect(toKey(easterSunday(year))).toBe(expected)
  })
})

describe('colombianHolidays', () => {
  it('2026 coincide con el calendario oficial', () => {
    const got = colombianHolidays(2026).map((h) => `${toKey(h.date)} ${h.name}`)
    expect(got).toEqual([
      '2026-01-01 Año Nuevo',
      '2026-01-12 Día de los Reyes Magos',
      '2026-03-23 Día de San José',
      '2026-04-02 Jueves Santo',
      '2026-04-03 Viernes Santo',
      '2026-05-01 Día del Trabajo',
      '2026-05-18 Ascensión del Señor',
      '2026-06-08 Corpus Christi',
      '2026-06-15 Sagrado Corazón de Jesús',
      '2026-06-29 San Pedro y San Pablo',
      '2026-07-20 Día de la Independencia',
      '2026-08-07 Batalla de Boyacá',
      '2026-08-17 Asunción de la Virgen',
      '2026-10-12 Día de la Raza',
      '2026-11-02 Todos los Santos',
      '2026-11-16 Independencia de Cartagena',
      '2026-12-08 Inmaculada Concepción',
      '2026-12-25 Navidad',
    ])
  })

  it('siempre hay 18 festivos y están ordenados', () => {
    for (let year = 2020; year <= 2060; year++) {
      const list = colombianHolidays(year)
      expect(list).toHaveLength(18)
      const times = list.map((h) => h.date.getTime())
      expect(times).toEqual([...times].sort((a, b) => a - b))
    }
  })

  it('los festivos trasladables (Ley Emiliani) siempre caen lunes', () => {
    const movable = [
      'Día de los Reyes Magos',
      'Día de San José',
      'San Pedro y San Pablo',
      'Asunción de la Virgen',
      'Día de la Raza',
      'Todos los Santos',
      'Independencia de Cartagena',
      'Ascensión del Señor',
      'Corpus Christi',
      'Sagrado Corazón de Jesús',
    ]
    for (let year = 2020; year <= 2060; year++) {
      for (const h of colombianHolidays(year)) {
        if (movable.includes(h.name)) expect(h.date.getUTCDay(), `${year} ${h.name}`).toBe(1)
      }
    }
  })

  it('un festivo que ya cae lunes no se traslada', () => {
    // 29 de junio de 2026 es lunes
    const sanPedro = colombianHolidays(2026).find((h) => h.name === 'San Pedro y San Pablo')
    expect(toKey(sanPedro!.date)).toBe('2026-06-29')
  })

  it('un festivo que cae domingo pasa al lunes siguiente', () => {
    // 1 de noviembre de 2026 es domingo
    const santos = colombianHolidays(2026).find((h) => h.name === 'Todos los Santos')
    expect(toKey(santos!.date)).toBe('2026-11-02')
  })
})

describe('holidayMap', () => {
  it('mapea clave -> nombre para varios años', () => {
    const map = holidayMap([2026, 2027])
    expect(map.get('2026-12-25')).toBe('Navidad')
    expect(map.get('2027-12-25')).toBe('Navidad')
    expect(map.get('2026-12-26')).toBeUndefined()
  })

  it('une los nombres cuando dos festivos coinciden el mismo día', () => {
    let year = 0
    for (let y = 2000; y <= 2100 && !year; y++) {
      const keys = colombianHolidays(y).map((h) => toKey(h.date))
      if (new Set(keys).size < keys.length) year = y
    }
    expect(year, 'debe existir un año con festivos coincidentes').toBeGreaterThan(0)
    expect([...holidayMap([year]).values()].some((n) => n.includes(' / '))).toBe(true)
  })

  it('makeDate usa UTC', () => {
    expect(makeDate(2026, 0, 1).getUTCDate()).toBe(1)
  })
})
