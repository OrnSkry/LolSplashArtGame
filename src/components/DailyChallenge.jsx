import { useChampionData } from '../hooks/useChampionData'
import { useDailyChallenge } from '../hooks/useDailyChallenge'
import { splashArtUrl } from '../lib/dataDragon'
import { DAILY_CHAMPION_COUNT, DAILY_MAX_ATTEMPTS } from '../lib/dailyChallenge'
import GameBoard from './GameBoard'
import GuessInput from './GuessInput'
import HintsPanel from './HintsPanel'
import PseudoEntry from './PseudoEntry'
import DailySummary from './DailySummary'
import DailyLeaderboard from './DailyLeaderboard'
import AdBlockerWarning from './AdBlockerWarning'

function DailyChallengeContent({
  loading,
  error,
  phase,
  dateKey,
  champions,
  champion,
  roundIndex,
  attemptsUsed,
  guessStatus,
  lastWrongGuess,
  cachedResult,
  pseudoError,
  claimingPseudo,
  submitPseudo,
  handleGuess,
  nextRound,
}) {
  if (loading) return <p className="text-slate-400">Chargement des champions...</p>
  if (error) return <p className="text-red-400">Erreur lors du chargement : {error.message}</p>

  if (phase === 'pseudo') {
    return <PseudoEntry onSubmit={submitPseudo} error={pseudoError} submitting={claimingPseudo} />
  }

  if (phase === 'locked') {
    return (
      <>
        <DailySummary result={cachedResult} />
        <DailyLeaderboard dateKey={dateKey} currentPseudo={cachedResult?.pseudo} />
      </>
    )
  }

  if (!champion) return <p className="text-slate-400">Préparation du défi du jour...</p>

  const revealLevel = guessStatus === 'correct' ? DAILY_MAX_ATTEMPTS : attemptsUsed
  const isLastRound = roundIndex === DAILY_CHAMPION_COUNT - 1

  return (
    <>
      <p className="text-slate-300">
        Champion {roundIndex + 1} / {DAILY_CHAMPION_COUNT}
      </p>

      <GameBoard
        splashUrl={splashArtUrl(champion.id)}
        attemptsUsed={revealLevel}
        maxAttempts={DAILY_MAX_ATTEMPTS}
      />

      <p className="text-slate-300">
        Tentatives : {attemptsUsed} / {DAILY_MAX_ATTEMPTS}
      </p>

      {guessStatus === 'correct' && (
        <p className="text-green-400 font-semibold">🎉 Bravo, c'était bien {champion.name} !</p>
      )}

      {guessStatus === 'lost' && (
        <p className="text-red-400 font-semibold">💀 Perdu, c'était {champion.name}.</p>
      )}

      {!guessStatus && (
        <>
          <GuessInput champions={champions} onGuess={handleGuess} />
          {lastWrongGuess && (
            <p className="text-amber-400 text-sm">
              ❌ {lastWrongGuess} n'est pas le bon champion, réessaie.
            </p>
          )}
          <HintsPanel champion={champion} attemptsUsed={attemptsUsed} />
        </>
      )}

      {guessStatus && !isLastRound && (
        <button
          type="button"
          onClick={nextRound}
          className="px-4 py-2 rounded bg-purple-600 text-white text-sm"
        >
          Champion suivant
        </button>
      )}
    </>
  )
}

export default function DailyChallenge() {
  const { champions, loading, error } = useChampionData()
  const dailyChallenge = useDailyChallenge(champions)

  return (
    <>
      {dailyChallenge.firebaseBlocked && <AdBlockerWarning />}
      <DailyChallengeContent loading={loading} error={error} champions={champions} {...dailyChallenge} />
    </>
  )
}
