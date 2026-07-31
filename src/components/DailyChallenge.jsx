import { useEffect, useState } from 'react'
import { useChampionData } from '../hooks/useChampionData'
import { useDailyChallenge } from '../hooks/useDailyChallenge'
import { splashArtUrl } from '../lib/dataDragon'
import { DAILY_CHAMPION_COUNT, DAILY_MAX_ATTEMPTS } from '../lib/dailyChallenge'
import { useI18n } from '../i18n/LocaleContext'
import GameBoard from './GameBoard'
import GuessInput from './GuessInput'
import HintsPanel from './HintsPanel'
import PseudoEntry from './PseudoEntry'
import DailySummary from './DailySummary'
import DailyLeaderboard from './DailyLeaderboard'
import AdBlockerWarning from './AdBlockerWarning'

// Chrono affiché en direct pendant une manche, purement visuel : le temps
// réellement noté est calculé côté hook au moment de la réponse. S'arrête de
// tourner dès qu'une réponse est donnée (guessStatus non nul).
function useElapsedSeconds(roundStartedAt, running) {
  const [elapsedMs, setElapsedMs] = useState(0)

  useEffect(() => {
    if (!running || roundStartedAt === null) return
    setElapsedMs(Date.now() - roundStartedAt)
    const interval = setInterval(() => {
      setElapsedMs(Date.now() - roundStartedAt)
    }, 250)
    return () => clearInterval(interval)
  }, [roundStartedAt, running])

  return elapsedMs
}

function timeTierClass(ms) {
  if (ms < 5_000) return 'text-green-400'
  if (ms < 15_000) return 'text-yellow-400'
  if (ms < 30_000) return 'text-orange-400'
  return 'text-red-400'
}

function DailyChallengeContent({
  t,
  loading,
  error,
  phase,
  dateKey,
  champions,
  champion,
  roundIndex,
  attemptsUsed,
  roundStartedAt,
  guessStatus,
  lastWrongGuess,
  cachedResult,
  pseudoError,
  claimingPseudo,
  submitPseudo,
  handleGuess,
  nextRound,
}) {
  const elapsedMs = useElapsedSeconds(roundStartedAt, guessStatus === null)
  if (loading) return <p className="text-slate-400">{t('common.loadingChampions')}</p>
  if (error) return <p className="text-red-400">{t('common.loadingError', { message: error.message })}</p>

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

  if (!champion) return <p className="text-slate-400">{t('daily.preparing')}</p>

  const revealLevel = guessStatus === 'correct' ? DAILY_MAX_ATTEMPTS : attemptsUsed
  const isLastRound = roundIndex === DAILY_CHAMPION_COUNT - 1
  // attemptsUsed ne compte que les essais ratés (utilisé pour le score) ; la
  // tentative gagnante doit être comptée dans l'affichage sinon un succès du
  // premier coup affiche "0 tentative".
  const displayedAttempts = guessStatus === 'correct' ? attemptsUsed + 1 : attemptsUsed

  return (
    <>
      <p className="text-slate-300">
        {t('daily.championProgress', { current: roundIndex + 1, total: DAILY_CHAMPION_COUNT })}
      </p>

      <GameBoard
        splashUrl={splashArtUrl(champion.id)}
        attemptsUsed={revealLevel}
        maxAttempts={DAILY_MAX_ATTEMPTS}
      />

      <p className="text-slate-300">
        {t('game.attempts', { used: displayedAttempts, max: DAILY_MAX_ATTEMPTS })}
      </p>

      {!guessStatus && (
        <p className={`text-sm font-mono ${timeTierClass(elapsedMs)}`}>
          {t('daily.roundTimer', { seconds: Math.floor(elapsedMs / 1000) })}
        </p>
      )}

      {guessStatus === 'correct' && (
        <p className="text-green-400 font-semibold">{t('game.won', { name: champion.name })}</p>
      )}

      {guessStatus === 'lost' && (
        <p className="text-red-400 font-semibold">{t('game.lost', { name: champion.name })}</p>
      )}

      {!guessStatus && (
        <>
          <GuessInput champions={champions} onGuess={handleGuess} />
          {lastWrongGuess && (
            <p className="text-amber-400 text-sm">
              {t('game.wrongGuess', { name: lastWrongGuess })}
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
          {t('daily.nextChampion')}
        </button>
      )}
    </>
  )
}

export default function DailyChallenge() {
  const { t, locale } = useI18n()
  const { champions, loading, error } = useChampionData(locale)
  const dailyChallenge = useDailyChallenge(champions, locale)

  return (
    <>
      {dailyChallenge.firebaseBlocked && <AdBlockerWarning />}
      <DailyChallengeContent t={t} loading={loading} error={error} champions={champions} {...dailyChallenge} />
    </>
  )
}
