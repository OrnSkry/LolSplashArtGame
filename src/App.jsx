import { useState } from 'react'
import FreePlayGame from './components/FreePlayGame'
import DailyChallenge from './components/DailyChallenge'

const VIEWS = [
  { value: 'freeplay', label: 'Mode libre' },
  { value: 'daily', label: 'Défi du jour' },
]

function App() {
  const [view, setView] = useState('freeplay')

  return (
    <div className="min-h-screen bg-slate-900 text-slate-100 px-6 py-10">
      <header className="max-w-3xl mx-auto mb-8 text-center">
        <h1 className="text-3xl font-bold">LoL Champion Guesser</h1>
        <p className="text-slate-400 mt-2">Devine le champion à partir de son splash art</p>
      </header>

      <main className="max-w-3xl mx-auto flex flex-col items-center gap-6">
        <div className="inline-flex rounded-lg bg-slate-800 p-1 gap-1">
          {VIEWS.map((option) => (
            <button
              key={option.value}
              type="button"
              onClick={() => setView(option.value)}
              className={`px-4 py-2 rounded-md text-sm transition ${
                view === option.value
                  ? 'bg-purple-600 text-white'
                  : 'text-slate-300 hover:text-white'
              }`}
            >
              {option.label}
            </button>
          ))}
        </div>

        {view === 'freeplay' ? <FreePlayGame /> : <DailyChallenge />}
      </main>

      <footer className="max-w-3xl mx-auto mt-10 pt-6 border-t border-slate-800 text-center text-xs text-slate-500">
        <p>
          Ce site n'est affilié, associé, autorisé, approuvé par, ou de quelque manière que ce
          soit officiellement lié à Riot Games, Inc. Riot Games, League of Legends et PvP.net sont
          des marques ou des marques déposées de Riot Games, Inc.
        </p>
      </footer>
    </div>
  )
}

export default App
