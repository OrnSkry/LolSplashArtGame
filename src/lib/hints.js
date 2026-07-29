import { championHints } from '../data/championHints'

const RANGED_THRESHOLD = 300

function attackTypeFor(champion, t) {
  return champion.stats.attackrange >= RANGED_THRESHOLD ? t('hints.ranged') : t('hints.melee')
}

function resourceTypeFor(champion, t) {
  return champion.partype && champion.partype.trim() ? champion.partype : t('hints.noResource')
}

// Retourne la liste cumulative des indices débloqués selon le nombre de
// tentatives ratées, dans l'ordre du game-design-doc.
export function hintsForAttempt(champion, attemptsUsed, t) {
  const extra = championHints[champion.id] || {}
  const hints = []

  if (attemptsUsed >= 0) {
    hints.push({
      label: t('hints.releaseDate'),
      value: extra.releaseYear ? String(extra.releaseYear) : t('hints.unavailable'),
    })
  }
  if (attemptsUsed >= 1) {
    hints.push({ label: t('hints.role'), value: champion.tags.join(' / ') })
  }
  if (attemptsUsed >= 2) {
    hints.push({ label: t('hints.region'), value: extra.region || t('hints.unavailable') })
  }
  if (attemptsUsed >= 3) {
    hints.push({ label: t('hints.attackType'), value: attackTypeFor(champion, t) })
  }
  if (attemptsUsed >= 4) {
    hints.push({
      label: t('hints.firstLetterResource'),
      value: `${champion.name.charAt(0)}... — ${resourceTypeFor(champion, t)}`,
    })
  }

  return hints
}
