import { useMemo, useState } from 'react'
import FreePlayGame from './components/FreePlayGame'
import DailyChallenge from './components/DailyChallenge'
import DailyLeaderboard from './components/DailyLeaderboard'
import LanguageSwitcher from './components/LanguageSwitcher'
import { useI18n } from './i18n/LocaleContext'
import { dailyKeyFor } from './lib/dailyChallenge'
import { usePseudoContext } from './context/PseudoContext'

function App() {
  const { t } = useI18n()
  const { pseudo } = usePseudoContext()
  const [view, setView] = useState('daily')
  const dateKey = useMemo(() => dailyKeyFor(new Date()), [])

  const VIEWS = [
    { value: 'freeplay', label: t('modeToggle.freeplay') },
    { value: 'daily', label: t('modeToggle.daily') },
  ]

  return (
    <div className="min-h-screen bg-slate-900 text-slate-100 px-6 py-10">
      <header className="max-w-3xl mx-auto mb-8 text-center relative">
        <div className="absolute right-0 top-0">
          <LanguageSwitcher />
        </div>
        <h1 className="text-3xl font-bold">LoL Champion Guesser</h1>
        <p className="text-slate-400 mt-2">{t('app.subtitle')}</p>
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

        <DailyLeaderboard dateKey={dateKey} currentPseudo={pseudo} />
      </main>

      <footer className="max-w-3xl mx-auto mt-10 pt-6 border-t border-slate-800 text-center text-xs text-slate-500">
        <p>{t('app.footerDisclaimer')}</p>
      </footer>
    </div>
  )
}

export default App
