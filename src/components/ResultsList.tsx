import { useState } from 'react'
import { formatLong, formatShort } from '../lib/dates'
import type { DayClassifier, VacationWindow } from '../lib/optimizer'
import { DayStrip } from './DayStrip'

interface Props {
  results: VacationWindow[]
  classifier: DayClassifier
  selectedIndex: number
  onSelect: (index: number) => void
}

const INITIAL_VISIBLE = 5

export function ResultsList({ results, classifier, selectedIndex, onSelect }: Props) {
  const [showAll, setShowAll] = useState(false)

  if (results.length === 0) {
    return (
      <section className="rounded-2xl bg-white dark:bg-neutral-900 p-4 text-slate-500 dark:text-neutral-400 shadow-sm ring-1 ring-slate-200 dark:ring-neutral-700 sm:p-6">
        No hay fechas disponibles con esta configuración.
      </section>
    )
  }

  return (
    <section className="rounded-2xl bg-white dark:bg-neutral-900 p-4 shadow-sm ring-1 ring-slate-200 dark:ring-neutral-700 sm:p-6">
      <h2 className="mb-1 text-lg font-semibold">Mejores fechas</h2>
      <p className="mb-4 text-sm text-slate-500 dark:text-neutral-400">
        Ordenadas por días totales de descanso. Toca una para ver el detalle.
      </p>

      <ol className="space-y-3">
        {(showAll ? results : results.slice(0, INITIAL_VISIBLE)).map((r, i) => {
          const selected = i === selectedIndex
          return (
            <li key={r.vacationStart.toISOString()}>
              <button
                type="button"
                onClick={() => onSelect(i)}
                aria-expanded={selected}
                className={`w-full rounded-xl border p-3 text-left transition sm:p-4 ${
                  selected
                    ? 'border-emerald-500 bg-emerald-50 dark:bg-emerald-950 ring-2 ring-emerald-200 dark:ring-emerald-800'
                    : 'border-slate-200 dark:border-neutral-700 hover:border-emerald-300 dark:hover:border-emerald-700 hover:bg-slate-50 dark:hover:bg-neutral-800 active:bg-slate-100 dark:active:bg-neutral-800'
                }`}
              >
                <div className="flex items-start gap-3">
                  <span className="mt-0.5 flex h-7 w-7 shrink-0 items-center justify-center rounded-full bg-slate-800 text-xs font-bold text-white dark:bg-neutral-200 dark:text-neutral-900">
                    {i + 1}
                  </span>
                  <div className="min-w-0 flex-1">
                    <p className="font-semibold leading-snug">
                      {formatShort(r.offStart)} → {formatLong(r.offEnd)}
                    </p>
                    <p className="mt-1 text-sm text-slate-600 dark:text-neutral-300">
                      Pide del <strong>{formatShort(r.vacationStart)}</strong> al{' '}
                      <strong>{formatShort(r.vacationEnd)}</strong>
                    </p>
                  </div>
                  <div className="shrink-0 text-right">
                    <div className="text-2xl font-bold leading-none text-emerald-600 dark:text-emerald-400 sm:text-3xl">{r.totalDays}</div>
                    <div className="mt-1 text-[11px] text-slate-500 dark:text-neutral-400">días libres</div>
                  </div>
                </div>

                <div className="mt-3 flex flex-wrap gap-1.5 text-xs">
                  <span className="rounded-full bg-emerald-600 px-2 py-0.5 font-medium text-white">
                    {r.vacationDays} de vacaciones
                  </span>
                  <span className="rounded-full bg-emerald-100 dark:bg-emerald-900 px-2 py-0.5 font-medium text-emerald-800 dark:text-emerald-200">
                    +{r.freeDays} gratis
                  </span>
                  <span className="rounded-full bg-slate-100 dark:bg-neutral-800 px-2 py-0.5 font-medium text-slate-600 dark:text-neutral-300">
                    x{r.efficiency.toFixed(2)}
                  </span>
                  {r.holidays.map((h) => (
                    <span
                      key={h.date.toISOString()}
                      className="rounded-full bg-rose-100 dark:bg-rose-950 px-2 py-0.5 font-medium text-rose-700 dark:text-rose-300"
                    >
                      {h.name}
                    </span>
                  ))}
                </div>

                {selected && <DayStrip window={r} classifier={classifier} />}
              </button>
            </li>
          )
        })}
      </ol>

      {results.length > INITIAL_VISIBLE && (
        <button
          type="button"
          onClick={() => setShowAll(!showAll)}
          className="mt-3 w-full rounded-xl py-3 text-sm font-medium text-emerald-700 dark:text-emerald-300 transition hover:bg-emerald-50 dark:hover:bg-emerald-950 active:bg-emerald-100 dark:active:bg-emerald-900"
        >
          {showAll ? 'Ver menos' : `Ver más opciones (${results.length - INITIAL_VISIBLE})`}
        </button>
      )}
    </section>
  )
}
