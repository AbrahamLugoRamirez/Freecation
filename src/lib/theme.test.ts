import { describe, expect, it } from 'vitest'
import { isDark, parsePref } from './theme'

describe('parsePref', () => {
  it('acepta claro y oscuro', () => {
    expect(parsePref('light')).toBe('light')
    expect(parsePref('dark')).toBe('dark')
  })

  it('usa "sistema" por defecto, sin valor o con basura', () => {
    expect(parsePref(null)).toBe('system')
    expect(parsePref('system')).toBe('system')
    expect(parsePref('azul')).toBe('system')
  })
})

describe('isDark', () => {
  it('sistema sigue la preferencia del sistema', () => {
    expect(isDark('system', true)).toBe(true)
    expect(isDark('system', false)).toBe(false)
  })

  it('claro y oscuro ignoran el sistema', () => {
    expect(isDark('light', true)).toBe(false)
    expect(isDark('dark', false)).toBe(true)
  })
})
