import { createContext, useCallback, useContext, useMemo, useState } from 'react'
import { DEFAULT_LOCALE, SUPPORTED_LOCALES, detectLocale, translate } from './translations'

const STORAGE_KEY = 'lcg:locale'
const LocaleContext = createContext(null)

function getInitialLocale() {
  try {
    const stored = localStorage.getItem(STORAGE_KEY)
    if (stored && SUPPORTED_LOCALES.includes(stored)) return stored
  } catch {
    // localStorage indisponible (navigation privée...) : on retombe sur la détection.
  }
  return detectLocale()
}

export function LocaleProvider({ children }) {
  const [locale, setLocaleState] = useState(getInitialLocale)

  const setLocale = useCallback((next) => {
    if (!SUPPORTED_LOCALES.includes(next)) return
    setLocaleState(next)
    try {
      localStorage.setItem(STORAGE_KEY, next)
    } catch {
      // Pas grave : le choix ne survivra juste pas à un rechargement.
    }
  }, [])

  const value = useMemo(
    () => ({
      locale,
      setLocale,
      t: (key, vars) => translate(locale, key, vars),
    }),
    [locale, setLocale]
  )

  return <LocaleContext.Provider value={value}>{children}</LocaleContext.Provider>
}

export function useI18n() {
  const ctx = useContext(LocaleContext)
  if (!ctx) throw new Error('useI18n must be used within a LocaleProvider')
  return ctx
}

export { DEFAULT_LOCALE }
