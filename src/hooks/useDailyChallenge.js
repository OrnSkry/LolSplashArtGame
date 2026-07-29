import { useCallback, useEffect, useMemo, useState } from 'react'
import {
  DAILY_CHAMPION_COUNT,
  DAILY_MAX_ATTEMPTS,
  computeSortKey,
  computeTotalScore,
  dailyKeyFor,
  selectDailyChampions,
} from '../lib/dailyChallenge'
import {
  getCachedDailyResult,
  getPseudo,
  setCachedDailyResult,
  setPseudo as persistPseudo,
} from '../lib/dailyStorage'
import { ensureAnonymousAuth } from '../lib/firebase'
import { submitDailyResult } from '../lib/leaderboard'

// Orchestre la session "Défi du jour" : pseudo -> 10 rounds -> récap verrouillé.
// phase: 'pseudo' | 'playing' | 'locked'
export function useDailyChallenge(champions) {
  const dateKey = useMemo(() => dailyKeyFor(new Date()), [])
  const dailyChampions = useMemo(
    () => (champions.length ? selectDailyChampions(champions, new Date()) : []),
    [champions]
  )

  const [pseudo, setPseudoState] = useState(() => getPseudo())
  const [cachedResult, setCachedResultState] = useState(() => getCachedDailyResult(dateKey))
  const [roundIndex, setRoundIndex] = useState(0)
  const [attemptsUsed, setAttemptsUsed] = useState(0)
  const [guessStatus, setGuessStatus] = useState(null) // null | 'correct' | 'lost'
  const [lastWrongGuess, setLastWrongGuess] = useState(null)
  const [, setAttempts] = useState([])
  const [startedAt, setStartedAt] = useState(null)

  const phase = cachedResult ? 'locked' : pseudo ? 'playing' : 'pseudo'
  const champion = dailyChampions[roundIndex] || null

  // Connexion anonyme en arrière-plan, invisible pour le joueur : donne un
  // uid disponible au moment de soumettre le résultat en fin de défi.
  useEffect(() => {
    ensureAnonymousAuth().catch((err) => {
      console.error('Connexion Firebase anonyme impossible :', err)
    })
  }, [])

  // Démarre le chrono dès qu'on entre en phase de jeu, que ce soit juste
  // après avoir saisi un pseudo ou directement (pseudo déjà mémorisé d'une
  // session précédente, qui saute l'écran de saisie).
  useEffect(() => {
    if (phase === 'playing' && startedAt === null) {
      setStartedAt(Date.now())
    }
  }, [phase, startedAt])

  const submitPseudo = useCallback((value) => {
    const trimmed = value.trim().slice(0, 24)
    if (!trimmed) return
    persistPseudo(trimmed)
    setPseudoState(trimmed)
  }, [])

  const finishRound = useCallback(
    (attemptsUsedFinal) => {
      setAttempts((prev) => {
        const next = [...prev, attemptsUsedFinal]

        if (next.length >= DAILY_CHAMPION_COUNT) {
          const score = computeTotalScore(next)
          const totalTimeMs = Date.now() - (startedAt ?? Date.now())
          const result = {
            pseudo,
            score,
            totalTimeMs,
            attempts: next,
            sortKey: computeSortKey(score, totalTimeMs),
            completedAt: Date.now(),
          }
          setCachedDailyResult(dateKey, result)
          setCachedResultState(result)

          // Meilleur effort : le résultat reste visible localement même si
          // l'envoi au leaderboard échoue (hors ligne, Firebase non configuré...).
          ensureAnonymousAuth()
            .then((user) => submitDailyResult(dateKey, user.uid, result))
            .catch((err) => {
              console.error('Envoi du résultat au classement impossible :', err)
            })
        }

        return next
      })
    },
    [dateKey, pseudo, startedAt]
  )

  const handleGuess = useCallback(
    (guessedChampion) => {
      if (!champion || guessStatus) return

      if (guessedChampion.id === champion.id) {
        setGuessStatus('correct')
        setLastWrongGuess(null)
        finishRound(attemptsUsed)
        return
      }

      setLastWrongGuess(guessedChampion.name)
      const next = Math.min(DAILY_MAX_ATTEMPTS, attemptsUsed + 1)
      setAttemptsUsed(next)
      if (next >= DAILY_MAX_ATTEMPTS) {
        setGuessStatus('lost')
        finishRound(DAILY_MAX_ATTEMPTS)
      }
    },
    [champion, guessStatus, attemptsUsed, finishRound]
  )

  const nextRound = useCallback(() => {
    setRoundIndex((i) => i + 1)
    setAttemptsUsed(0)
    setGuessStatus(null)
    setLastWrongGuess(null)
  }, [])

  return {
    phase,
    dateKey,
    champion,
    roundIndex,
    attemptsUsed,
    guessStatus,
    lastWrongGuess,
    cachedResult,
    submitPseudo,
    handleGuess,
    nextRound,
  }
}
