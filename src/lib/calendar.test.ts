import { describe, expect, it } from 'vitest'
import { googleCalendarUrl, icsFile } from './calendar'
import { makeDate } from './dates'
import type { VacationWindow } from './optimizer'

const w: VacationWindow = {
  offStart: makeDate(2026, 11, 26),
  offEnd: makeDate(2027, 0, 3),
  vacationStart: makeDate(2026, 11, 28),
  vacationEnd: makeDate(2026, 11, 31),
  totalDays: 9,
  vacationDays: 4,
  freeDays: 5,
  holidays: [{ date: makeDate(2027, 0, 1), name: 'Año Nuevo' }],
  efficiency: 9 / 4,
}

describe('icsFile', () => {
  const lines = icsFile(w, new Date('2026-12-01T10:20:30.123Z')).split('\r\n')

  it('es un VCALENDAR válido terminado en CRLF', () => {
    expect(lines[0]).toBe('BEGIN:VCALENDAR')
    expect(lines.at(-2)).toBe('END:VCALENDAR')
    expect(lines.at(-1)).toBe('')
  })

  it('el evento es de todo el día y el fin es exclusivo (día siguiente)', () => {
    expect(lines).toContain('DTSTART;VALUE=DATE:20261226')
    expect(lines).toContain('DTEND;VALUE=DATE:20270104')
    expect(lines).toContain('DTSTAMP:20261201T102030Z')
  })

  it('escapa comas del texto', () => {
    const multi = icsFile({ ...w, holidays: [...w.holidays, { date: w.offEnd, name: 'Otro' }] }).split('\r\n')
    expect(multi.find((l) => l.startsWith('DESCRIPTION'))).toContain('Festivos: Año Nuevo\\, Otro.')
  })

  it('sin festivos no agrega la frase de festivos', () => {
    expect(icsFile({ ...w, holidays: [] })).not.toContain('Festivos')
  })

  it('usa la fecha actual por defecto en DTSTAMP', () => {
    expect(icsFile(w)).toMatch(/DTSTAMP:\d{8}T\d{6}Z/)
  })
})

describe('googleCalendarUrl', () => {
  it('apunta a la plantilla de Google con fechas de todo el día', () => {
    const url = new URL(googleCalendarUrl(w))
    expect(url.origin + url.pathname).toBe('https://calendar.google.com/calendar/render')
    expect(url.searchParams.get('action')).toBe('TEMPLATE')
    expect(url.searchParams.get('dates')).toBe('20261226/20270104')
    expect(url.searchParams.get('text')).toContain('9 días libres')
  })
})
