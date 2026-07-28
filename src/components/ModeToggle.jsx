const MODES = [
  { value: 'base', label: 'Splash de base' },
  { value: 'skins', label: 'Skins' },
]

export default function ModeToggle({ mode, onChange }) {
  return (
    <div className="inline-flex rounded-lg bg-slate-800 p-1 gap-1">
      {MODES.map((option) => (
        <button
          key={option.value}
          type="button"
          onClick={() => onChange(option.value)}
          className={`px-4 py-2 rounded-md text-sm transition ${
            mode === option.value
              ? 'bg-purple-600 text-white'
              : 'text-slate-300 hover:text-white'
          }`}
        >
          {option.label}
        </button>
      ))}
    </div>
  )
}
