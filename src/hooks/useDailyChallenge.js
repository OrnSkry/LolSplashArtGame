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
import { claimPseudo, InvalidPseudoError, PseudoAlreadyClaimedError, PseudoTakenError } from '../lib/pseudos'

// Orchestre la session "Défi du jour" : pseudo -> 10 rounds -> récap verrouillé.
// phase: 'pseudo' | 'playing' | 'locked'
export function useDailyChallenge(champions, locale) {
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
  const [, setRoundResults] = useState([])
  const [startedAt, setStartedAt] = useState(null)
  const [roundStartedAt, setRoundStartedAt] = useState(null)
  const [pseudoError, setPseudoError] = useState(null)
  const [claimingPseudo, setClaimingPseudo] = useState(false)
  const [firebaseBlocked, setFirebaseBlocked] = useState(false)

  const phase = cachedResult ? 'locked' : pseudo ? 'playing' : 'pseudo'
  const champion = dailyChampions[roundIndex] || null

  // Connexion anonyme en arrière-plan, invisible pour le joueur : donne un
  // uid disponible au moment de soumettre le résultat en fin de défi. Un
  // échec ici (le plus souvent un bloqueur de pub qui coupe les requêtes
  // vers Firebase) veut dire que ni la sauvegarde du score ni le classement
  // ne pourront fonctionner -- on le signale au joueur via firebaseBlocked.
  useEffect(() => {
    ensureAnonymousAuth()
      .then(() => setFirebaseBlocked(false))
      .catch((err) => {
        console.error('Connexion Firebase anonyme impossible :', err)
        setFirebaseBlocked(true)
      })
  }, [])

  // Démarre le chrono dès qu'on entre en phase de jeu, que ce soit juste
  // après avoir saisi un pseudo ou directement (pseudo déjà mémorisé d'une
  // session précédente, qui saute l'écran de saisie). Le chrono de manche
  // démarre en même temps pour la première manche ; nextRound() le relance
  // ensuite à chaque nouveau champion.
  useEffect(() => {
    if (phase === 'playing' && startedAt === null) {
      const now = Date.now()
      setStartedAt(now)
      setRoundStartedAt(now)
    }
  }, [phase, startedAt])

  // Un joueur qui revient (pseudo déjà mémorisé) saute submitPseudo/claimPseudo
  // en entrant directement en phase 'playing'. On (re)tente la réservation en
  // silence pour que sa réservation existe bien côté serveur -- sans jamais
  // bloquer une partie déjà commencée si ça échoue ou si le pseudo s'avère
  // pris par un autre uid (cas rare, juste loggé pour investigation).
  useEffect(() => {
    if (phase !== 'playing' || !pseudo) return
    ensureAnonymousAuth()
      .then((user) => claimPseudo(user.uid, pseudo, locale))
      .catch((err) => {
        console.warn('Réservation silencieuse du pseudo impossible :', err.message)
      })
  }, [phase, pseudo, locale])

  const submitPseudo = useCallback(async (value) => {
    const trimmed = value.trim().slice(0, 24)
    if (!trimmed) return

    setPseudoError(null)
    setClaimingPseudo(true)
    try {
      const user = await ensureAnonymousAuth()
      const claimed = await claimPseudo(user.uid, trimmed, locale)
      persistPseudo(claimed)
      setPseudoState(claimed)
    } catch (err) {
      if (
        err instanceof PseudoTakenError ||
        err instanceof PseudoAlreadyClaimedError ||
        err instanceof InvalidPseudoError
      ) {
        setPseudoError(err.message)
      } else {
        // Vérification d'unicité indisponible (hors ligne, Firebase non
        // configuré...) : on laisse jouer plutôt que de bloquer le jeu.
        console.error('Vérification du pseudo impossible, on continue sans vérifier :', err)
        persistPseudo(trimmed)
        setPseudoState(trimmed)
      }
    } finally {
      setClaimingPseudo(false)
    }
  }, [locale])

  const finishRound = useCallback(
    (attemptsUsedFinal, roundTimeMs) => {
      setRoundResults((prev) => {
        const next = [...prev, { attemptsUsedFinal, roundTimeMs }]

        if (next.length >= DAILY_CHAMPION_COUNT) {
          const attempts = next.map((r) => r.attemptsUsedFinal)
          const roundTimesMs = next.map((r) => r.roundTimeMs)
          const score = computeTotalScore(attempts, roundTimesMs)
          const totalTimeMs = Date.now() - (startedAt ?? Date.now())
          const result = {
            pseudo,
            score,
            totalTimeMs,
            attempts,
            roundTimesMs,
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
      const roundTimeMs = Date.now() - (roundStartedAt ?? Date.now())

      if (guessedChampion.id === champion.id) {
        setGuessStatus('correct')
        setLastWrongGuess(null)
        finishRound(attemptsUsed, roundTimeMs)
        return
      }

      setLastWrongGuess(guessedChampion.name)
      const next = Math.min(DAILY_MAX_ATTEMPTS, attemptsUsed + 1)
      setAttemptsUsed(next)
      if (next >= DAILY_MAX_ATTEMPTS) {
        setGuessStatus('lost')
        finishRound(DAILY_MAX_ATTEMPTS, roundTimeMs)
      }
    },
    [champion, guessStatus, attemptsUsed, roundStartedAt, finishRound]
  )

  const nextRound = useCallback(() => {
    setRoundIndex((i) => i + 1)
    setAttemptsUsed(0)
    setGuessStatus(null)
    setLastWrongGuess(null)
    setRoundStartedAt(Date.now())
  }, [])

  return {
    phase,
    dateKey,
    champion,
    roundIndex,
    attemptsUsed,
    roundStartedAt,
    guessStatus,
    lastWrongGuess,
    cachedResult,
    pseudoError,
    claimingPseudo,
    firebaseBlocked,
    submitPseudo,
    handleGuess,
    nextRound,
  }
}
