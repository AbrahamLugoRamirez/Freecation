import { addDays, diffDays, makeDate } from './dates'
import { createClassifier, windowFrom, type VacationWindow } from './optimizer'

export interface YearPlanInput {
  year: number
  /** Total de días hábiles de vacaciones a repartir en bloques. */
  vacationDays: number
  workDays: number[]
  minDate: Date
  /** Si el total lo permite, al menos un bloque debe tener tantos días hábiles seguidos (0 = sin regla). */
  minBlock: number
}

export interface YearPlan {
  /** Bloques en orden cronológico, sin solaparse. */
  windows: VacationWindow[]
  totalDays: number
  vacationDays: number
}

/** Margen tras el 31 de diciembre: un bloque que termina en diciembre puede extenderse al año siguiente. */
const TAIL = 60

interface Step {
  t: number
  d: number
  f: number
  window: VacationWindow | null
}

/**
 * Reparte los días de vacaciones en varios bloques que no se solapan y que suman el máximo de días
 * libres. Programación dinámica sobre (día, días gastados, ¿ya hay un bloque largo?).
 * Devuelve null si no hay forma de repartirlos (p. ej. sin días laborales o sin fechas disponibles).
 */
export function planYear(input: YearPlanInput): YearPlan | null {
  const { year, vacationDays: total, workDays, minDate, minBlock } = input
  if (total < 1 || workDays.length === 0) return null

  const classifier = createClassifier([year - 1, year, year + 1, year + 2], workDays)
  const yearStart = makeDate(year, 0, 1)
  const yearEnd = makeDate(year, 11, 31)
  const firstStart = minDate > yearStart ? minDate : yearStart
  const length = diffDays(yearStart, yearEnd) + 1 + TAIL
  const needLong = minBlock > 0 && total >= minBlock

  // Candidatos agrupados por el índice (desde el 1 de enero) del primer día libre del bloque
  const byStart: VacationWindow[][] = Array.from({ length }, () => [])
  for (let start = firstStart; start <= yearEnd; start = addDays(start, 1)) {
    if (classifier.isFree(start)) continue
    for (let k = 1; k <= total; k++) {
      const w = windowFrom(start, k, classifier, minDate)
      if (w.vacationEnd > yearEnd) break
      byStart[Math.max(0, diffDays(yearStart, w.offStart))].push(w)
    }
  }

  // best[t][d][f]: máximo de días libres con el frente en t, d días gastados y f = hay bloque largo
  const best = Array.from({ length: length + 1 }, () => Array.from({ length: total + 1 }, () => [-1, -1]))
  const parent = new Map<string, Step>()
  const key = (t: number, d: number, f: number) => `${t}/${d}/${f}`
  const relax = (t: number, d: number, f: number, value: number, from: Step) => {
    if (value > best[t][d][f]) {
      best[t][d][f] = value
      parent.set(key(t, d, f), from)
    }
  }

  best[0][0][0] = 0
  for (let t = 0; t < length; t++) {
    for (let d = 0; d <= total; d++) {
      for (let f = 0; f <= 1; f++) {
        const value = best[t][d][f]
        if (value < 0) continue
        relax(t + 1, d, f, value, { t, d, f, window: null })
        for (const w of byStart[t]) {
          const end = diffDays(yearStart, w.offEnd) + 1
          if (d + w.vacationDays > total || end > length) continue
          const nf = f || (minBlock > 0 && w.vacationDays >= minBlock) ? 1 : 0
          relax(end, d + w.vacationDays, nf, value + w.totalDays, { t, d, f, window: w })
        }
      }
    }
  }

  const finalF = needLong ? 1 : best[length][total][1] > best[length][total][0] ? 1 : 0
  const totalDays = best[length][total][finalF]
  if (totalDays < 0) return null

  const windows: VacationWindow[] = []
  let [t, d, f] = [length, total, finalF]
  while (t > 0) {
    const step = parent.get(key(t, d, f))!
    if (step.window) windows.push(step.window)
    ;({ t, d, f } = step)
  }
  return { windows: windows.reverse(), totalDays, vacationDays: total }
}
