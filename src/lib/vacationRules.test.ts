import { describe, expect, it } from 'vitest'
import { isBelowLegalMinimum, MIN_CONTINUOUS_DAYS } from './vacationRules'

describe('isBelowLegalMinimum', () => {
  it('el mínimo legal es de 6 días hábiles continuos', () => {
    expect(MIN_CONTINUOUS_DAYS).toBe(6)
  })

  it('menos de 6 días está por debajo; 6 o más no', () => {
    expect(isBelowLegalMinimum(1)).toBe(true)
    expect(isBelowLegalMinimum(5)).toBe(true)
    expect(isBelowLegalMinimum(6)).toBe(false)
    expect(isBelowLegalMinimum(30)).toBe(false)
  })
})
