import { SUPPORTED_LOCALES } from '../i18n/translations'
import { useI18n } from '../i18n/LocaleContext'

const LOCALE_LABELS = { fr: 'FR', en: 'EN' }

export default function LanguageSwitcher() {
  const { locale, setLocale } = useI18n()

  return (
    <div className="inline-flex rounded-lg bg-slate-800 p-1 gap-1 text-xs">
      {SUPPORTED_LOCALES.map((code) => (
        <button
          key={code}
          type="button"
          onClick={() => setLocale(code)}
          aria-pressed={locale === code}
          className={`px-2 py-1 rounded-md transition ${
            locale === code ? 'bg-purple-600 text-white' : 'text-slate-300 hover:text-white'
          }`}
        >
          {LOCALE_LABELS[code]}
        </button>
      ))}
    </div>
  )
}
