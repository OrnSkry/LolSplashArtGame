import { useCallback, useEffect, useMemo, useState } from 'react'
import { useChampionData } from './hooks/useChampionData'
import { splashArtUrl, fetchChampionDetail, pickRandomSkin } from './lib/dataDragon'
import GameBoard from './components/GameBoard'
import ModeToggle from './components/ModeToggle'
import GuessInput from './components/GuessInput'
import HintsPanel from './components/HintsPanel'

const MAX_ATTEMPTS = 5

function pickRandomChampion(champions) {
  return champions[Math.floor(Math.random() * champions.length)]
}

function App() {
  const { version, champions, loading, error } = useChampionData()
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

    fetchChampionDetail(version, champion.id)
      .then((detail) => {
        if (!cancelled) setSkin(pickRandomSkin(detail.skins))
      })
      .catch((err) => {
        if (!cancelled) setSkinError(err)
      })

    return () => {
      cancelled = true
    }
  }, [mode, champion, version])

  const splashUrl = useMemo(() => {
    if (!champion) return null
    if (mode === 'skins') return skin ? splashArtUrl(champion.id, skin.num) : null
    return splashArtUrl(champion.id)
  }, [champion, mode, skin])

  // Une victoire révèle l'image en entier, mais ne doit pas fausser le
  // compteur de tentatives réellement utilisées affiché au joueur.
  const revealLevel = guessStatus === 'correct' ? MAX_ATTEMPTS : attemptsUsed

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
    <div className="min-h-screen bg-slate-900 text-slate-100 px-6 py-10">
      <header className="max-w-3xl mx-auto mb-8 text-center">
        <h1 className="text-3xl font-bold">LoL Champion Guesser</h1>
        <p className="text-slate-400 mt-2">Devine le champion à partir de son splash art</p>
      </header>

      <main className="max-w-3xl mx-auto flex flex-col items-center gap-6">
        {loading && <p className="text-slate-400">Chargement des champions...</p>}

        {error && <p className="text-red-400">Erreur lors du chargement : {error.message}</p>}

        {champion && (
          <>
            <ModeToggle mode={mode} onChange={handleModeChange} />

            {skinError && (
              <p className="text-red-400 text-sm">
                Erreur lors du chargement des skins : {skinError.message}
              </p>
            )}

            {splashUrl ? (
              <GameBoard
                splashUrl={splashUrl}
                attemptsUsed={revealLevel}
                maxAttempts={MAX_ATTEMPTS}
              />
            ) : (
              !skinError && <p className="text-slate-400">Chargement du skin...</p>
            )}

            <p className="text-slate-300">
              Tentatives : {attemptsUsed} / {MAX_ATTEMPTS}
            </p>

            {guessStatus === 'correct' && (
              <p className="text-green-400 font-semibold">
                🎉 Bravo, c'était bien {champion.name} !
              </p>
            )}

            {guessStatus === 'lost' && (
              <p className="text-red-400 font-semibold">
                💀 Perdu, c'était {champion.name}.
              </p>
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

            <button
              type="button"
              onClick={rollNewChampion}
              className="px-4 py-2 rounded bg-slate-800 border border-slate-700 text-sm"
            >
              Nouveau champion
            </button>
          </>
        )}
      </main>
    </div>
  )
}

export default App
