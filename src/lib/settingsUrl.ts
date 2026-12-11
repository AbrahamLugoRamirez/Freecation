export const MAX_VACATION_DAYS = 30

export interface PlanSettings {
  year: number
  vacationDays: number
  workDays: number[]
}

/** Query string compacta: ?year=2027&days=8&work=12345 (work = un dígito por día laboral, 0 = domingo). */
export function toSearch(s: PlanSettings): string {
  const params = new URLSearchParams({
    year: String(s.year),
    days: String(s.vacationDays),
    work: [...s.workDays].sort().join(''),
  })
  return params.toString()
}

/** Lee la query string; cada campo inválido o ausente cae al valor por defecto, sin romper los demás. */
export function parseSettings(search: string, defaults: PlanSettings, years: number[]): PlanSettings {
  const params = new URLSearchParams(search)

  const year = Number(params.get('year'))
  const days = Number(params.get('days'))
  const work = params.get('work') ?? ''
  const workDays = [...new Set(work.split('').map(Number))]

  return {
    year: years.includes(year) ? year : defaults.year,
    vacationDays: Number.isInteger(days) && days >= 1 && days <= MAX_VACATION_DAYS ? days : defaults.vacationDays,
    workDays: /^[0-6]+$/.test(work) ? workDays : defaults.workDays,
  }
}
