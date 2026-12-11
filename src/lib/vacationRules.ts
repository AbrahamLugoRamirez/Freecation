/** Art. 190 CST: cada año se deben disfrutar al menos 6 días hábiles continuos de vacaciones. */
export const MIN_CONTINUOUS_DAYS = 6

/** Con menos días el plan solo es válido si el bloque mínimo de 6 ya se tomó aparte. */
export function isBelowLegalMinimum(vacationDays: number): boolean {
  return vacationDays < MIN_CONTINUOUS_DAYS
}
