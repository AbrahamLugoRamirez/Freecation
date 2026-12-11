import { describe, expect, it } from 'vitest'
import { makeDate } from './dates'
import { dayLabel } from './dayLabel'
import { createClassifier, type VacationWindow } from './optimizer'

const classifier = createClassifier([2026], [1, 2, 3, 4, 5])
const selected = {
  offStart: makeDate(2026, 5, 6),
  offEnd: makeDate(2026, 5, 9),
} as VacationWindow

describe('dayLabel', () => {
  it('día laboral normal: solo la fecha', () => {
    expect(dayLabel(makeDate(2026, 5, 10), classifier)).toMatch(/^[^,]+, 10 jun 2026$/)
  })

  it('fin de semana: no laboral', () => {
    expect(dayLabel(makeDate(2026, 5, 6), classifier)).toMatch(/, no laboral$/)
  })

  it('festivo con nombre', () => {
    expect(dayLabel(makeDate(2026, 11, 25), classifier)).toMatch(/, festivo, Navidad$/)
  })

  it('día hábil dentro del bloque seleccionado es de vacaciones', () => {
    expect(dayLabel(makeDate(2026, 5, 9), classifier, selected)).toMatch(/, día de vacaciones$/)
  })

  it('fin de semana dentro del bloque sigue siendo no laboral', () => {
    expect(dayLabel(makeDate(2026, 5, 6), classifier, selected)).toMatch(/, no laboral$/)
  })

  it('un festivo nunca cuenta como día de vacaciones (es libre)', () => {
    const navidad = { offStart: makeDate(2026, 11, 24), offEnd: makeDate(2026, 11, 26) } as VacationWindow
    expect(dayLabel(makeDate(2026, 11, 25), classifier, navidad)).toMatch(/, festivo, Navidad$/)
  })
})
