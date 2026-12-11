import { formatLong, formatShort } from '../lib/dates'
import type { YearPlan } from '../lib/yearPlan'

export function YearPlanCard({ plan }: { plan: YearPlan | null }) {
  if (!plan || plan.windows.length < 2) return null

  return (
    <section className="rounded-2xl bg-white p-4 shadow-sm ring-1 ring-slate-200 dark:bg-neutral-900 dark:ring-neutral-700 sm:p-6">
      <h2 className="mb-1 text-lg font-semibold">Plan del año en varios bloques</h2>
      <p className="mb-4 text-sm text-slate-500 dark:text-neutral-400">
        Repartiendo tus {plan.vacationDays} días en {plan.windows.length} bloques consigues{' '}
        <strong className="text-emerald-600 dark:text-emerald-400">{plan.totalDays} días libres</strong> en total.
      </p>
      <ol className="space-y-2">
        {plan.windows.map((w) => (
          <li
            key={w.vacationStart.toISOString()}
            className="flex items-start justify-between gap-3 rounded-xl border border-slate-200 p-3 dark:border-neutral-700"
          >
            <div className="min-w-0 text-sm">
              <p className="font-semibold">
                {formatShort(w.offStart)} → {formatLong(w.offEnd)}
              </p>
              <p className="text-slate-600 dark:text-neutral-300">
                Pide {w.vacationDays} {w.vacationDays === 1 ? 'día' : 'días'}: del {formatShort(w.vacationStart)} al{' '}
                {formatShort(w.vacationEnd)}
              </p>
            </div>
            <span className="shrink-0 text-xl font-bold text-emerald-600 dark:text-emerald-400">{w.totalDays}</span>
          </li>
        ))}
      </ol>
    </section>
  )
}
