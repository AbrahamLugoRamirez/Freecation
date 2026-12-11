import { useMemo, useState } from 'react'
import { CoffeeButton } from './components/CoffeeButton'
import { HolidayList } from './components/HolidayList'
import { ResultsList } from './components/ResultsList'
import { ThemeToggle } from './components/ThemeToggle'
import { SettingsForm, type Settings } from './components/SettingsForm'
import { YearCalendar } from './components/YearCalendar'
import { YearPlanCard } from './components/YearPlanCard'
import { today } from './lib/dates'
import { isBelowLegalMinimum, MIN_CONTINUOUS_DAYS } from './lib/vacationRules'
import { createClassifier, findBestWindows } from './lib/optimizer'
import { planYear } from './lib/yearPlan'

const TODAY = today()
const CURRENT_YEAR = TODAY.getUTCFullYear()
const YEARS = [CURRENT_YEAR, CURRENT_YEAR + 1, CURRENT_YEAR + 2]

function App() {
  const [settings, setSettings] = useState<Settings>({
    // A partir de octubre suele interesar más planear el año siguiente
    year: TODAY.getUTCMonth() >= 9 ? CURRENT_YEAR + 1 : CURRENT_YEAR,
    vacationDays: 5,
    workDays: [1, 2, 3, 4, 5],
  })
  const [selectedIndex, setSelectedIndex] = useState(0)

  const results = useMemo(
    () =>
      findBestWindows({
        year: settings.year,
        vacationDays: settings.vacationDays,
        workDays: settings.workDays,
        minDate: TODAY,
        limit: 10,
      }),
    [settings],
  )

  const plan = useMemo(
    () =>
      planYear({
        year: settings.year,
        vacationDays: settings.vacationDays,
        workDays: settings.workDays,
        minDate: TODAY,
        minBlock: MIN_CONTINUOUS_DAYS,
      }),
    [settings],
  )

  const classifier = useMemo(
    () => createClassifier([settings.year - 1, settings.year, settings.year + 1], settings.workDays),
    [settings.year, settings.workDays],
  )

  const updateSettings = (next: Settings) => {
    setSettings(next)
    setSelectedIndex(0)
  }

  return (
    <div className="mx-auto max-w-7xl px-3 py-6 sm:px-6 sm:py-8">
      <header className="mb-6 px-1 sm:mb-8">
        <div className="mb-3 flex justify-end">
          <ThemeToggle />
        </div>
        <h1 className="text-2xl font-bold tracking-tight text-slate-900 dark:text-neutral-100 sm:text-4xl">
          🌴 Freecation <span className="text-emerald-600 dark:text-emerald-400">Colombia</span>
        </h1>
        <p className="mt-2 text-sm text-slate-600 dark:text-neutral-300 sm:text-base">
          Dinos cuántos días de vacaciones tienes y te mostramos cuándo tomarlos para aprovechar al máximo los
          puentes festivos.
        </p>
      </header>

      {/* En celular: datos → resultados → calendario → festivos. En escritorio los festivos van al lado. */}
      <div className="grid gap-4 sm:gap-6 lg:grid-cols-[minmax(0,2fr)_minmax(0,1fr)]">
        <div className="space-y-4 sm:space-y-6">
          <SettingsForm settings={settings} years={YEARS} onChange={updateSettings} />
          {isBelowLegalMinimum(settings.vacationDays) && (
            <p className="rounded-xl bg-amber-50 p-3 text-sm text-amber-800 dark:bg-amber-950 dark:text-amber-200">
              ℹ️ Cada año debes tomar al menos {MIN_CONTINUOUS_DAYS} días hábiles de vacaciones seguidos (art. 190 del
              Código Sustantivo del Trabajo). Con menos días, este plan sirve si ya disfrutaste ese bloque aparte.
            </p>
          )}
          <ResultsList
            results={results}
            classifier={classifier}
            selectedIndex={selectedIndex}
            onSelect={setSelectedIndex}
          />
          <YearPlanCard plan={plan} />
        </div>
        <aside className="order-last lg:order-none">
          <HolidayList year={settings.year} />
        </aside>
        <div className="lg:col-span-2">
          <YearCalendar year={settings.year} classifier={classifier} selected={results[selectedIndex]} />
        </div>
      </div>

      <footer className="mt-8 px-1 text-center text-xs text-slate-400 dark:text-neutral-400">
        Festivos calculados según la Ley 51 de 1983 (Ley Emiliani) y el calendario de Semana Santa.
        <div>
          <CoffeeButton />
        </div>
      </footer>
    </div>
  )
}

export default App
