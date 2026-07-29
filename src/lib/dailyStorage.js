const PSEUDO_KEY = 'lcg:pseudo'
const dailyResultKey = (dateKey) => `lcg:daily:${dateKey}`

export function getPseudo() {
  try {
    return localStorage.getItem(PSEUDO_KEY) || ''
  } catch {
    return ''
  }
}

export function setPseudo(pseudo) {
  try {
    localStorage.setItem(PSEUDO_KEY, pseudo)
  } catch {
    // localStorage indisponible (navigation privée stricte, quota...) : on continue sans persister.
  }
}

export function getCachedDailyResult(dateKey) {
  try {
    const raw = localStorage.getItem(dailyResultKey(dateKey))
    return raw ? JSON.parse(raw) : null
  } catch {
    return null
  }
}

export function setCachedDailyResult(dateKey, result) {
  try {
    localStorage.setItem(dailyResultKey(dateKey), JSON.stringify(result))
  } catch {
    // idem
  }
}
