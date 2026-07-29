import { computeChampionScore, DAILY_CHAMPION_COUNT } from '../lib/dailyChallenge'
import { useI18n } from '../i18n/LocaleContext'

function formatDuration(ms) {
  const totalSeconds = Math.round(ms / 1000)
  const minutes = Math.floor(totalSeconds / 60)
  const seconds = totalSeconds % 60
  return `${minutes}m ${String(seconds).padStart(2, '0')}s`
}

export default function DailySummary({ result }) {
  const { t } = useI18n()
  if (!result) return null

  return (
    <div className="w-full max-w-sm flex flex-col gap-3">
      <div className="text-center">
        <p className="text-2xl font-bold text-purple-400">
          {result.score} / {DAILY_CHAMPION_COUNT * 100}
        </p>
        <p className="text-slate-400 text-sm">
          {t('dailySummary.totalTime', { time: formatDuration(result.totalTimeMs) })}
        </p>
      </div>

      <ul className="flex flex-col gap-1 text-sm">
        {result.attempts.map((attemptsUsedFinal, index) => (
          <li
            key={index}
            className="flex justify-between bg-slate-800 border border-slate-700 rounded px-3 py-1.5"
          >
            <span className="text-slate-400">{t('dailySummary.championLabel', { index: index + 1 })}</span>
            <span className="text-slate-100">{computeChampionScore(attemptsUsedFinal)} pts</span>
          </li>
        ))}
      </ul>
    </div>
  )
}
