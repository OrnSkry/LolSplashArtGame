import { useChampionData } from './hooks/useChampionData'
import { squareIconUrl } from './lib/dataDragon'

function App() {
  const { version, champions, loading, error } = useChampionData()

  return (
    <div className="min-h-screen bg-slate-900 text-slate-100 px-6 py-10">
      <header className="max-w-5xl mx-auto mb-8 text-center">
        <h1 className="text-3xl font-bold">LoL Champion Guesser</h1>
        <p className="text-slate-400 mt-2">
          Validation du fetch Data Dragon{version ? ` — patch ${version}` : ''}
        </p>
      </header>

      <main className="max-w-5xl mx-auto">
        {loading && <p className="text-center text-slate-400">Chargement des champions...</p>}

        {error && (
          <p className="text-center text-red-400">
            Erreur lors du chargement : {error.message}
          </p>
        )}

        {!loading && !error && (
          <>
            <p className="text-center text-slate-400 mb-6">
              {champions.length} champions récupérés
            </p>
            <ul className="grid grid-cols-2 sm:grid-cols-3 md:grid-cols-4 lg:grid-cols-6 gap-4">
              {champions.map((champion) => (
                <li
                  key={champion.id}
                  className="flex flex-col items-center gap-2 bg-slate-800 rounded-lg p-3"
                >
                  <img
                    src={squareIconUrl(version, champion.id)}
                    alt={champion.name}
                    className="w-16 h-16 rounded"
                    loading="lazy"
                  />
                  <span className="text-sm text-center">{champion.name}</span>
                </li>
              ))}
            </ul>
          </>
        )}
      </main>
    </div>
  )
}

export default App
