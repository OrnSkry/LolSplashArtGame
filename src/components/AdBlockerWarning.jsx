import { useState } from 'react'

const DISMISS_KEY = 'lcg:adblock-warning-dismissed'

function getDismissed() {
  try {
    return sessionStorage.getItem(DISMISS_KEY) === '1'
  } catch {
    return false
  }
}

export default function AdBlockerWarning() {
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
        <h2 className="text-lg font-semibold text-amber-400">Bloqueur de publicité détecté</h2>
        <p className="text-slate-300 text-sm">
          Un bloqueur de publicité ou une protection anti-pistage (uBlock, AdBlock, protection
          renforcée du navigateur...) semble empêcher la connexion au classement. Ton score ne
          pourra pas être sauvegardé ni apparaître dans le classement du jour tant qu'il est actif.
        </p>
        <p className="text-slate-400 text-xs">
          Désactive-le pour ce site puis recharge la page. Tu peux aussi continuer sans : le défi
          reste jouable, mais ton résultat restera uniquement sur cet appareil.
        </p>
        <button
          type="button"
          onClick={dismiss}
          className="self-end px-4 py-2 rounded bg-purple-600 text-white text-sm"
        >
          J'ai compris
        </button>
      </div>
    </div>
  )
}
