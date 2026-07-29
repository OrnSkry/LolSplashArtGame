import { useCallback, useEffect, useMemo, useState } from 'react'
import { useChampionData } from '../hooks/useChampionData'
import { splashArtUrl, fetchChampionDetail, pickRandomSkin } from '../lib/dataDragon'
import { useI18n } from '../i18n/LocaleContext'
import GameBoard from './GameBoard'
import ModeToggle from './ModeToggle'
import GuessInput from './GuessInput'
import HintsPanel from './HintsPanel'

const MAX_ATTEMPTS = 5

function pickRandomChampion(champions) {
  return champions[Math.floor(Math.random() * champions.length)]
}

export default function FreePlayGame() {
  const { t, locale } = useI18n()
  const { version, champions, loading, error } = useChampionData(locale)
  const [attemptsUsed, setAttemptsUsed] = useState(0)
  const [mode, setMode] = useState('base')
  const [champion, setChampion] = useState(null)
  const [skin, setSkin] = useState(null)
  const [skinError, setSkinError] = useState(null)
  const [guessStatus, setGuessStatus] = useState(null) // null | 'correct' | 'lost'
  const [lastWrongGuess, setLastWrongGuess] = useState(null)

  useEffect(() => {
    if (champions.length && !champion) {
      setChampion(pickRandomChampion(champions))
    }
  }, [champions, champion])

  // Un changement de langue refetch la liste des champions (nouveaux objets) :
  // on resynchronise la référence pour que le nom affiché reste dans la bonne langue,
  // sans changer le champion à deviner (même id).
  useEffect(() => {
    if (!champion || !champions.length) return
    const updated = champions.find((c) => c.id === champion.id)
    if (updated && updated !== champion) setChampion(updated)
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [champions])

  const rollNewChampion = useCallback(() => {
    if (!champions.length) return
    setChampion(pickRandomChampion(champions))
    setAttemptsUsed(0)
    setGuessStatus(null)
    setLastWrongGuess(null)
  }, [champions])

  const handleModeChange = useCallback(
    (newMode) => {
      setMode(newMode)
      rollNewChampion()
    },
    [rollNewChampion]
  )

  useEffect(() => {
    let cancelled = false
    setSkin(null)
    setSkinError(null)

    if (mode !== 'skins' || !champion || !version) return

    fetchChampionDetail(version, champion.id, locale)
      .then((detail) => {
        if (!cancelled) setSkin(pickRandomSkin(detail.skins))
      })
      .catch((err) => {
        if (!cancelled) setSkinError(err)
      })

    return () => {
      cancelled = true
    }
  }, [mode, champion, version, locale])

  const splashUrl = useMemo(() => {
    if (!champion) return null
    if (mode === 'skins') return skin ? splashArtUrl(champion.id, skin.num) : null
    return splashArtUrl(champion.id)
  }, [champion, mode, skin])

  // Une victoire révèle l'image en entier, mais ne doit pas fausser le
  // compteur de tentatives réellement utilisées affiché au joueur.
  const revealLevel = guessStatus === 'correct' ? MAX_ATTEMPTS : attemptsUsed
  // attemptsUsed ne compte que les essais ratés ; la tentative gagnante doit
  // être comptée dans l'affichage sinon un succès du premier coup affiche "0".
  const displayedAttempts = guessStatus === 'correct' ? attemptsUsed + 1 : attemptsUsed

  function handleGuess(guessedChampion) {
    if (!champion || guessStatus) return

    if (guessedChampion.id === champion.id) {
      setGuessStatus('correct')
      setLastWrongGuess(null)
      return
    }

    setLastWrongGuess(guessedChampion.name)
    const next = Math.min(MAX_ATTEMPTS, attemptsUsed + 1)
    setAttemptsUsed(next)
    if (next >= MAX_ATTEMPTS) setGuessStatus('lost')
  }

  return (
    <>
      {loading && <p className="text-slate-400">{t('common.loadingChampions')}</p>}

      {error && <p className="text-red-400">{t('common.loadingError', { message: error.message })}</p>}

      {champion && (
        <>
          <ModeToggle mode={mode} onChange={handleModeChange} />

          {skinError && (
            <p className="text-red-400 text-sm">
              {t('freeplay.skinError', { message: skinError.message })}
            </p>
          )}

          {splashUrl ? (
            <GameBoard splashUrl={splashUrl} attemptsUsed={revealLevel} maxAttempts={MAX_ATTEMPTS} />
          ) : (
            !skinError && <p className="text-slate-400">{t('freeplay.loadingSkin')}</p>
          )}

          <p className="text-slate-300">
            {t('game.attempts', { used: displayedAttempts, max: MAX_ATTEMPTS })}
          </p>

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

          <button
            type="button"
            onClick={rollNewChampion}
            className="px-4 py-2 rounded bg-slate-800 border border-slate-700 text-sm"
          >
            {t('freeplay.newChampion')}
          </button>
        </>
      )}
    </>
  )
}
