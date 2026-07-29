import { useState } from 'react'
import { useI18n } from '../i18n/LocaleContext'

const DISMISS_KEY = 'lcg:adblock-warning-dismissed'

function getDismissed() {
  try {
    return sessionStorage.getItem(DISMISS_KEY) === '1'
  } catch {
    return false
  }
}

export default function AdBlockerWarning() {
  const { t } = useI18n()
  const [dismissed, setDismissed] = useState(getDismissed)

  if (dismissed) return null

  function dismiss() {
    try {
      sessionStorage.setItem(DISMISS_KEY, '1')
    } catch {
      // stockage indisponible : la pop-up réapparaîtra au prochain rendu, tant pis.
    }
    setDismissed(true)
  }

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/60 px-4">
      <div className="w-full max-w-sm bg-slate-800 border border-slate-700 rounded-lg p-6 flex flex-col gap-4">
        <h2 className="text-lg font-semibold text-amber-400">{t('adBlocker.title')}</h2>
        <p className="text-slate-300 text-sm">{t('adBlocker.body1')}</p>
        <p className="text-slate-400 text-xs">{t('adBlocker.body2')}</p>
        <button
          type="button"
          onClick={dismiss}
          className="self-end px-4 py-2 rounded bg-purple-600 text-white text-sm"
        >
          {t('adBlocker.dismiss')}
        </button>
      </div>
    </div>
  )
}
