import { useMemo, useState } from 'react'
import { useI18n } from '../i18n/LocaleContext'

export default function GuessInput({ champions, onGuess, disabled = false }) {
  const { t } = useI18n()
  const [query, setQuery] = useState('')
  const [open, setOpen] = useState(false)
  const [highlighted, setHighlighted] = useState(0)

  const matches = useMemo(() => {
    const q = query.trim().toLowerCase()
    if (!q) return []
    return champions.filter((champion) => champion.name.toLowerCase().includes(q)).slice(0, 8)
  }, [champions, query])

  function selectChampion(champion) {
    setQuery('')
    setOpen(false)
    setHighlighted(0)
    onGuess(champion)
  }

  function handleKeyDown(event) {
    if (!open || matches.length === 0) return
    if (event.key === 'ArrowDown') {
      event.preventDefault()
      setHighlighted((i) => Math.min(i + 1, matches.length - 1))
    } else if (event.key === 'ArrowUp') {
      event.preventDefault()
      setHighlighted((i) => Math.max(i - 1, 0))
    } else if (event.key === 'Enter') {
      event.preventDefault()
      selectChampion(matches[highlighted])
    } else if (event.key === 'Escape') {
      setOpen(false)
    }
  }

  return (
    <div className="relative w-full max-w-sm">
      <input
        type="text"
        value={query}
        disabled={disabled}
        onChange={(event) => {
          setQuery(event.target.value)
          setOpen(true)
          setHighlighted(0)
        }}
        onFocus={() => setOpen(true)}
        onBlur={() => setOpen(false)}
        onKeyDown={handleKeyDown}
        placeholder={t('guessInput.placeholder')}
        aria-autocomplete="list"
        className="w-full px-4 py-2 rounded-lg bg-slate-800 border border-slate-700 text-slate-100 placeholder-slate-500 focus:outline-none focus:border-purple-500 disabled:opacity-40"
      />

      {open && matches.length > 0 && (
        <ul className="absolute z-10 mt-1 w-full max-h-64 overflow-y-auto rounded-lg bg-slate-800 border border-slate-700 shadow-lg">
          {matches.map((champion, index) => (
            <li key={champion.id}>
              <button
                type="button"
                onMouseDown={(event) => event.preventDefault()}
                onClick={() => selectChampion(champion)}
                className={`w-full text-left px-4 py-2 text-sm ${
                  index === highlighted
                    ? 'bg-purple-600 text-white'
                    : 'text-slate-200 hover:bg-slate-700'
                }`}
              >
                {champion.name}
              </button>
            </li>
          ))}
        </ul>
      )}
    </div>
  )
}
