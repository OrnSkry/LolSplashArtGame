import { hintsForAttempt } from '../lib/hints'
import { useI18n } from '../i18n/LocaleContext'

export default function HintsPanel({ champion, attemptsUsed }) {
  const { t } = useI18n()
  const hints = hintsForAttempt(champion, attemptsUsed, t)
  if (hints.length === 0) return null

  return (
    <ul className="w-full max-w-sm flex flex-col gap-2">
      {hints.map((hint) => (
        <li
          key={hint.label}
          className="flex justify-between gap-4 bg-slate-800 border border-slate-700 rounded-lg px-4 py-2 text-sm"
        >
          <span className="text-slate-400">{hint.label}</span>
          <span className="text-slate-100 font-medium">{hint.value}</span>
        </li>
      ))}
    </ul>
  )
}
