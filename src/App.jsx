import { useMemo, useState } from 'react'
import { useChampionData } from './hooks/useChampionData'
import { splashArtUrl } from './lib/dataDragon'
import GameBoard from './components/GameBoard'

const MAX_ATTEMPTS = 5

function App() {
  const { champions, loading, error } = useChampionData()
  const [attemptsUsed, setAttemptsUsed] = useState(0)

  const champion = useMemo(() => {
    if (!champions.length) return null
    return champions[Math.floor(Math.random() * champions.length)]
  }, [champions])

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
            <GameBoard
              splashUrl={splashArtUrl(champion.id)}
              attemptsUsed={attemptsUsed}
              maxAttempts={MAX_ATTEMPTS}
            />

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

            <p className="text-slate-500 text-sm">
              Debug — champion affiché : {champion.name}
            </p>
          </>
        )}
      </main>
    </div>
  )
}

export default App
