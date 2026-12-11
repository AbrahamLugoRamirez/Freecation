import { useEffect, useState } from 'react'
import { isDark, parsePref, THEME_KEY, type ThemePref } from '../lib/theme'

const OPTIONS: [ThemePref, string, string][] = [
  ['system', '💻', 'Sistema'],
  ['light', '☀️', 'Claro'],
  ['dark', '🌙', 'Oscuro'],
]

const query = () => matchMedia('(prefers-color-scheme: dark)')

export function ThemeToggle() {
  const [pref, setPref] = useState<ThemePref>(() => parsePref(localStorage.getItem(THEME_KEY)))

  useEffect(() => {
    const apply = () => document.documentElement.classList.toggle('dark', isDark(pref, query().matches))
    apply()
    if (pref === 'system') localStorage.removeItem(THEME_KEY)
    else localStorage.setItem(THEME_KEY, pref)

    // En modo sistema, reaccionar si el usuario cambia el tema del sistema con la app abierta
    const media = query()
    media.addEventListener('change', apply)
    // Se imprime siempre en claro, aunque la pantalla esté en oscuro
    const light = () => document.documentElement.classList.remove('dark')
    addEventListener('beforeprint', light)
    addEventListener('afterprint', apply)
    return () => {
      media.removeEventListener('change', apply)
      removeEventListener('beforeprint', light)
      removeEventListener('afterprint', apply)
    }
  }, [pref])

  return (
    <div role="group" aria-label="Tema" className="flex rounded-full bg-slate-100 p-0.5 text-xs dark:bg-neutral-800">
      {OPTIONS.map(([value, icon, label]) => (
        <button
          key={value}
          type="button"
          onClick={() => setPref(value)}
          aria-pressed={pref === value}
          title={label}
          className={`rounded-full px-3 py-1.5 font-medium transition ${
            pref === value
              ? 'bg-white text-slate-900 shadow-sm dark:bg-neutral-600 dark:text-neutral-100'
              : 'text-slate-500 hover:text-slate-700 dark:text-neutral-400 dark:hover:text-neutral-200'
          }`}
        >
          {icon}
          <span className="ml-1 hidden sm:inline">{label}</span>
        </button>
      ))}
    </div>
  )
}
