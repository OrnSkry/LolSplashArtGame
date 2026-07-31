import { dateSeed, mulberry32 } from './seed'

export const DAILY_CHAMPION_COUNT = 10
export const DAILY_MAX_ATTEMPTS = 5

const SCORE_PER_CHAMPION = 100
const SCORE_STEP = 20
const TIME_CAP_MS = 60 * 60 * 1000 // borne haute utilisée pour encoder le sortKey

// Malus de temps de réponse par manche, par paliers : moins punitif qu'une
// tentative ratée (20 pts) pour que la précision reste le facteur dominant,
// mais assez sensible pour départager deux joueurs qui trouvent du premier coup.
const TIME_PENALTY_TIERS = [
  { underMs: 5_000, penalty: 0 },
  { underMs: 15_000, penalty: 5 },
  { underMs: 30_000, penalty: 10 },
]
const TIME_PENALTY_MAX = 15

export function computeTimePenalty(roundTimeMs) {
  const tier = TIME_PENALTY_TIERS.find(({ underMs }) => roundTimeMs < underMs)
  return tier ? tier.penalty : TIME_PENALTY_MAX
}

// Convertit la date en clé stable "YYYY-MM-DD" (UTC), utilisée comme id de
// document Firestore et comme clé de cache localStorage.
export function dailyKeyFor(date = new Date()) {
  return date.toISOString().slice(0, 10)
}

// Tire 10 champions uniques, déterministes pour une date donnée : shuffle
// Fisher-Yates seedé par dateSeed(date), donc identique pour tout le monde
// le même jour. Le tri préalable par id neutralise l'ordre brut de Data
// Dragon (déjà stable en pratique, mais on ne veut pas en dépendre).
export function selectDailyChampions(champions, date = new Date(), count = DAILY_CHAMPION_COUNT) {
  const pool = [...champions].sort((a, b) => a.id.localeCompare(b.id))
  const rng = mulberry32(dateSeed(date))

  for (let i = pool.length - 1; i > 0; i--) {
    const j = Math.floor(rng() * (i + 1))
    ;[pool[i], pool[j]] = [pool[j], pool[i]]
  }

  return pool.slice(0, count)
}

// attemptsUsedFinal : nombre de tentatives ratées avant de trouver (0-4),
// ou DAILY_MAX_ATTEMPTS si le round est perdu -> score 0.
// roundTimeMs : temps écoulé entre l'affichage du champion et la bonne
// réponse (ou l'échec) -> malus croissant par palier, voir TIME_PENALTY_TIERS.
export function computeChampionScore(attemptsUsedFinal, roundTimeMs = 0) {
  return Math.max(0, SCORE_PER_CHAMPION - attemptsUsedFinal * SCORE_STEP - computeTimePenalty(roundTimeMs))
}

export function computeTotalScore(attempts, roundTimesMs = []) {
  return attempts.reduce(
    (total, attemptsUsedFinal, index) => total + computeChampionScore(attemptsUsedFinal, roundTimesMs[index] ?? 0),
    0
  )
}

// Clé de tri unique encodant "score d'abord, temps en départage", triable
// par un simple orderBy ascendant côté Firestore (pas besoin d'index composite).
export function computeSortKey(score, totalTimeMs) {
  const maxScore = SCORE_PER_CHAMPION * DAILY_CHAMPION_COUNT
  const cappedTime = Math.min(Math.max(totalTimeMs, 0), TIME_CAP_MS - 1)
  return (maxScore - score) * TIME_CAP_MS + cappedTime
}
