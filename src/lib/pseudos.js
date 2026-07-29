import { doc, getDoc, serverTimestamp, setDoc } from 'firebase/firestore'
import { db } from './firebase'
import { DEFAULT_LOCALE, translate } from '../i18n/translations'

export class PseudoTakenError extends Error {}

function pseudoKeyFor(pseudo) {
  return pseudo.trim().toLowerCase()
}

// Réserve un pseudo pour un uid donné, de façon permanente (pas remise à
// zéro chaque jour, contrairement au leaderboard). Si le pseudo appartient
// déjà à ce même uid (joueur qui revient), c'est un no-op réussi. S'il
// appartient à quelqu'un d'autre, lève PseudoTakenError. La réservation
// elle-même est en écriture create-only côté règles Firestore : même en cas
// de course entre deux joueurs sur le même pseudo au même instant, un seul
// des deux `create` peut réellement aboutir côté serveur.
export async function claimPseudo(uid, pseudo, appLocale = DEFAULT_LOCALE) {
  const trimmed = pseudo.trim()
  const key = pseudoKeyFor(trimmed)
  const ref = doc(db, 'pseudos', key)

  const existing = await getDoc(ref)
  if (existing.exists()) {
    if (existing.data().uid === uid) return trimmed
    throw new PseudoTakenError(translate(appLocale, 'pseudoErrors.taken', { pseudo: trimmed }))
  }

  try {
    await setDoc(ref, { uid, pseudo: trimmed, createdAt: serverTimestamp() })
  } catch {
    // Quelqu'un d'autre vient de prendre ce pseudo entre notre lecture et
    // notre écriture : la règle refuse l'écrasement, on le signale pareil.
    throw new PseudoTakenError(translate(appLocale, 'pseudoErrors.justTaken', { pseudo: trimmed }))
  }

  return trimmed
}
