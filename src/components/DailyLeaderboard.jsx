import { useEffect, useState } from 'react'
import { fetchDailyLeaderboard } from '../lib/leaderboard'
import { useI18n } from '../i18n/LocaleContext'

function formatDuration(ms) {
  const totalSeconds = Math.round(ms / 1000)
  const minutes = Math.floor(totalSeconds / 60)
  const seconds = totalSeconds % 60
  return `${minutes}m ${String(seconds).padStart(2, '0')}s`
}

export default function DailyLeaderboard({ dateKey, currentPseudo }) {
  const { t } = useI18n()
  const [entries, setEntries] = useState(null)
  const [error, setError] = useState(null)

  useEffect(() => {
    let cancelled = false
    fetchDailyLeaderboard(dateKey)
      .then((result) => {
        if (!cancelled) setEntries(result)
      })
      .catch((err) => {
        if (!cancelled) setError(err)
      })
    return () => {
      cancelled = true
    }
  }, [dateKey])

  return (
    <div className="w-full max-w-sm flex flex-col gap-2">
      <h2 className="text-lg font-semibold text-center">{t('dailyLeaderboard.title', { date: dateKey })}</h2>

      {error && (
        <p className="text-red-400 text-sm text-center">{t('dailyLeaderboard.unavailable')}</p>
      )}

      {!error && entries === null && (
        <p className="text-slate-400 text-sm text-center">{t('dailyLeaderboard.loading')}</p>
      )}

      {!error && entries && entries.length === 0 && (
        <p className="text-slate-400 text-sm text-center">
          {t('dailyLeaderboard.empty')}
        </p>
      )}

      {!error && entries && entries.length > 0 && (
        <ol className="flex flex-col gap-1 text-sm">
          {entries.map((entry, index) => (
            <li
              key={entry.uid}
              className={`flex justify-between gap-3 rounded px-3 py-1.5 border ${
                entry.pseudo === currentPseudo
                  ? 'bg-purple-600/20 border-purple-500'
                  : 'bg-slate-800 border-slate-700'
              }`}
            >
              <span className="text-slate-300">
                {index + 1}. {entry.pseudo}
              </span>
              <span className="text-slate-100 font-medium">
                {entry.score} pts — {formatDuration(entry.totalTimeMs)}
              </span>
            </li>
          ))}
        </ol>
      )}
    </div>
  )
}
