import { championHints } from '../data/championHints'

const RANGED_THRESHOLD = 300
const UNAVAILABLE = 'Indice indisponible'

function attackTypeFor(champion) {
  return champion.stats.attackrange >= RANGED_THRESHOLD ? 'Distance' : 'Mêlée'
}

function resourceTypeFor(champion) {
  return champion.partype && champion.partype.trim() ? champion.partype : 'Aucune'
}

// Retourne la liste cumulative des indices débloqués selon le nombre de
// tentatives ratées, dans l'ordre du game-design-doc.
export function hintsForAttempt(champion, attemptsUsed) {
  const extra = championHints[champion.id] || {}
  const hints = []

  if (attemptsUsed >= 1) {
    hints.push({
      label: 'Date de sortie',
      value: extra.releaseYear ? String(extra.releaseYear) : UNAVAILABLE,
    })
  }
  if (attemptsUsed >= 2) {
    hints.push({ label: 'Rôle', value: champion.tags.join(' / ') })
  }
  if (attemptsUsed >= 3) {
    hints.push({ label: 'Région', value: extra.region || UNAVAILABLE })
  }
  if (attemptsUsed >= 4) {
    hints.push({ label: "Type d'attaque", value: attackTypeFor(champion) })
  }
  if (attemptsUsed >= 5) {
    hints.push({
      label: 'Première lettre & ressource',
      value: `${champion.name.charAt(0)}... — ${resourceTypeFor(champion)}`,
    })
  }

  return hints
}
