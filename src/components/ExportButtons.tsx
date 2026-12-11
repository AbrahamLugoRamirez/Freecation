import { googleCalendarUrl, icsFile } from '../lib/calendar'
import type { VacationWindow } from '../lib/optimizer'

const linkClass =
  'flex-1 rounded-xl border border-slate-200 py-3 text-center text-sm font-medium text-slate-700 transition hover:bg-slate-50 active:bg-slate-100'

export function ExportButtons({ window }: { window: VacationWindow }) {
  return (
    <div className="mt-2 flex gap-2">
      <a href={googleCalendarUrl(window)} target="_blank" rel="noopener noreferrer" className={linkClass}>
        📅 Google Calendar
      </a>
      <a
        href={`data:text/calendar;charset=utf-8,${encodeURIComponent(icsFile(window))}`}
        download="vacaciones.ics"
        className={linkClass}
      >
        ⬇️ Descargar .ics
      </a>
    </div>
  )
}
