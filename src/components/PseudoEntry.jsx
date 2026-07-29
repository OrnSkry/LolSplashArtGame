import { useState } from 'react'
import { getPseudo } from '../lib/dailyStorage'

export default function PseudoEntry({ onSubmit, error, submitting }) {
  const [value, setValue] = useState(() => getPseudo())

  function handleSubmit(event) {
    event.preventDefault()
    onSubmit(value)
  }

  return (
    <form onSubmit={handleSubmit} className="flex flex-col items-center gap-3 w-full max-w-sm">
      <p className="text-slate-300 text-center">
        Choisis un pseudo pour le défi du jour et le classement.
      </p>
      <input
        type="text"
        value={value}
        onChange={(event) => setValue(event.target.value)}
        maxLength={24}
        placeholder="Ton pseudo..."
        disabled={submitting}
        className="w-full px-4 py-2 rounded-lg bg-slate-800 border border-slate-700 text-slate-100 placeholder-slate-500 focus:outline-none focus:border-purple-500 disabled:opacity-40"
      />
      {error && <p className="text-red-400 text-sm text-center">{error}</p>}
      <button
        type="submit"
        disabled={!value.trim() || submitting}
        className="px-4 py-2 rounded bg-purple-600 text-white text-sm disabled:opacity-40"
      >
        {submitting ? 'Vérification...' : 'Lancer le défi du jour'}
      </button>
    </form>
  )
}
