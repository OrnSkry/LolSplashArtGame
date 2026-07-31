import { createContext, useCallback, useContext, useState } from 'react'
import { getPseudo, setPseudo as persistPseudo } from '../lib/dailyStorage'

const PseudoContext = createContext(null)

// Partagé entre useDailyChallenge (qui le fait évoluer) et le classement
// affiché en permanence dans App (qui doit refléter le pseudo à jour dès
// qu'il est réservé, même avant la fin du défi du jour).
export function PseudoProvider({ children }) {
  const [pseudo, setPseudoState] = useState(() => getPseudo())

  const setPseudo = useCallback((next) => {
    setPseudoState(next)
    persistPseudo(next)
  }, [])

  return <PseudoContext.Provider value={{ pseudo, setPseudo }}>{children}</PseudoContext.Provider>
}

export function usePseudoContext() {
  const ctx = useContext(PseudoContext)
  if (!ctx) throw new Error('usePseudoContext must be used within a PseudoProvider')
  return ctx
}
