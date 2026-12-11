import { addDays, toKey } from './dates'
import type { VacationWindow } from './optimizer'

const compact = (date: Date) => toKey(date).replaceAll('-', '')

function title(w: VacationWindow) {
  return `Vacaciones (${w.totalDays} días libres)`
}

function details(w: VacationWindow) {
  const names = w.holidays.map((h) => h.name)
  const holidays = names.length ? ` Festivos: ${names.join(', ')}.` : ''
  return `Pide ${w.vacationDays} días de vacaciones, del ${toKey(w.vacationStart)} al ${toKey(w.vacationEnd)}.${holidays}`
}

/** Enlace para crear el evento (todo el día) en Google Calendar. El fin es exclusivo. */
export function googleCalendarUrl(w: VacationWindow): string {
  const params = new URLSearchParams({
    action: 'TEMPLATE',
    text: title(w),
    dates: `${compact(w.offStart)}/${compact(addDays(w.offEnd, 1))}`,
    details: details(w),
  })
  return `https://calendar.google.com/calendar/render?${params}`
}

const escapeText = (text: string) => text.replace(/[;,\\]/g, '\\$&').replace(/\n/g, '\\n')

/** Archivo .ics (RFC 5545) con un evento de todo el día; `now` solo alimenta DTSTAMP. */
export function icsFile(w: VacationWindow, now: Date = new Date()): string {
  const stamp = now.toISOString().replace(/[-:]/g, '').replace(/\.\d{3}/, '')
  return [
    'BEGIN:VCALENDAR',
    'VERSION:2.0',
    'PRODID:-//Freecation//ES',
    'BEGIN:VEVENT',
    `UID:${compact(w.offStart)}-${compact(w.offEnd)}@freecation`,
    `DTSTAMP:${stamp}`,
    `DTSTART;VALUE=DATE:${compact(w.offStart)}`,
    `DTEND;VALUE=DATE:${compact(addDays(w.offEnd, 1))}`,
    `SUMMARY:${escapeText(title(w))}`,
    `DESCRIPTION:${escapeText(details(w))}`,
    'END:VEVENT',
    'END:VCALENDAR',
    '',
  ].join('\r\n')
}
