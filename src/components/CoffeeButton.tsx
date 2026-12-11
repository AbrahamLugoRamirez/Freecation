import { useState } from 'react'

const BRE_B_KEY = 'abrahamlugoramirez07@gmail.com'

export function CoffeeButton() {
  const [copied, setCopied] = useState(false)

  const copy = async () => {
    // shortcut: sin fallback si el portapapeles no está disponible (requiere https/localhost)
    await navigator.clipboard.writeText(BRE_B_KEY)
    setCopied(true)
    setTimeout(() => setCopied(false), 2000)
  }

  return (
    <button
      type="button"
      onClick={copy}
      className="mt-3 inline-flex items-center gap-2 rounded-full border border-amber-300 dark:border-amber-700 bg-amber-50 dark:bg-amber-950 px-4 py-2 text-sm font-medium text-amber-800 dark:text-amber-200 hover:bg-amber-100 dark:hover:bg-amber-900"
    >
      ☕ {copied ? '¡Llave copiada! Pégala en tu app del banco' : `Invítame un café · Bre-B ${BRE_B_KEY}`}
    </button>
  )
}
