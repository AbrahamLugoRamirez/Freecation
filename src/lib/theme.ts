export type ThemePref = 'system' | 'light' | 'dark'

export const THEME_KEY = 'theme'

/** Cualquier valor guardado que no sea claro/oscuro se trata como "sistema" (el defecto). */
export function parsePref(value: string | null): ThemePref {
  return value === 'light' || value === 'dark' ? value : 'system'
}

export function isDark(pref: ThemePref, systemDark: boolean): boolean {
  return pref === 'dark' || (pref === 'system' && systemDark)
}
