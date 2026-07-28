import { useCallback, useEffect, useMemo, useState } from 'react'
import { useChampionData } from './hooks/useChampionData'
import { splashArtUrl, fetchChampionDetail, pickRandomSkin } from './lib/dataDragon'
import GameBoard from './components/GameBoard'
import ModeToggle from './components/ModeToggle'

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

  useEffect(() => {
    if (champions.length && !champion) {
      setChampion(pickRandomChampion(champions))
    }
  }, [champions, champion])

  const rollNewChampion = useCallback(() => {
    if (!champions.length) return
    setChampion(pickRandomChampion(champions))
    setAttemptsUsed(0)
  }, [champions])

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

  return (
    <div className="min-h-screen bg-slate-900 text-slate-100 px-6 py-10">
      <header className="max-w-3xl mx-auto mb-8 text-center">
        <h1 className="text-3xl font-bold">LoL Champion Guesser</h1>
        <p className="text-slate-400 mt-2">Test de la dépixelisation progressive</p>
      </header>

      <main className="max-w-3xl mx-auto flex flex-col items-center gap-6">
        {loading && <p className="text-slate-400">Chargement des champions...</p>}

        {error && <p className="text-red-400">Erreur lors du chargement : {error.message}</p>}

        {champion && (
          <>
            <ModeToggle mode={mode} onChange={setMode} />

            {skinError && (
              <p className="text-red-400 text-sm">
                Erreur lors du chargement des skins : {skinError.message}
              </p>
            )}

            {splashUrl ? (
              <GameBoard
                splashUrl={splashUrl}
                attemptsUsed={attemptsUsed}
                maxAttempts={MAX_ATTEMPTS}
              />
            ) : (
              !skinError && <p className="text-slate-400">Chargement du skin...</p>
            )}

            <div className="flex items-center gap-4">
              <button
                type="button"
                onClick={() => setAttemptsUsed((n) => Math.max(0, n - 1))}
                disabled={attemptsUsed === 0}
                className="px-4 py-2 rounded bg-slate-700 disabled:opacity-40"
              >
                Tentative précédente
              </button>
              <span>
                Tentatives ratées : {attemptsUsed} / {MAX_ATTEMPTS}
              </span>
              <button
                type="button"
                onClick={() => setAttemptsUsed((n) => Math.min(MAX_ATTEMPTS, n + 1))}
                disabled={attemptsUsed === MAX_ATTEMPTS}
                className="px-4 py-2 rounded bg-slate-700 disabled:opacity-40"
              >
                Échec suivant
              </button>
            </div>

            <button
              type="button"
              onClick={rollNewChampion}
              className="px-4 py-2 rounded bg-slate-800 border border-slate-700 text-sm"
            >
              Nouveau champion
            </button>

            <p className="text-slate-500 text-sm">
              Debug — champion : {champion.name}
              {mode === 'skins' && skin && ` — skin : ${skin.name === 'default' ? 'skin de base' : skin.name}`}
            </p>
          </>
        )}
      </main>
    </div>
  )
}

export default App
