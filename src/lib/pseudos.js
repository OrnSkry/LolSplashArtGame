import { doc, getDoc, serverTimestamp, writeBatch } from 'firebase/firestore'
import { db } from './firebase'
import { DEFAULT_LOCALE, translate } from '../i18n/translations'

export class PseudoTakenError extends Error {}
export class PseudoAlreadyClaimedError extends Error {}
export class InvalidPseudoError extends Error {}

// Doit rester identique à isValidPseudo() dans firestore.rules : une liste
// blanche ASCII stricte, pas juste un trim() côté client. Un espace de fin,
// un caractère zero-width ou un homoglyphe Unicode (ex. "Faker" vs "Fаker"
// avec un а cyrillique) produisent sinon deux pseudos distincts pour .lower()
// mais visuellement identiques, contournant l'unicité "un pseudo = un joueur".
const PSEUDO_PATTERN = /^[A-Za-z0-9_-]{1,24}$/

function pseudoKeyFor(pseudo) {
  return pseudo.trim().toLowerCase()
}

// Réserve un pseudo pour un uid donné, de façon permanente (pas remise à
// zéro chaque jour, contrairement au leaderboard). Si le pseudo appartient
// déjà à ce même uid (joueur qui revient), c'est un no-op réussi. S'il
// appartient à quelqu'un d'autre, lève PseudoTakenError.
//
// Un uid ne peut réserver qu'un seul pseudo : pseudoOwners/{uid} sert de
// verrou (voir firestore.rules). Les deux documents (pseudos/{key} puis
// pseudoOwners/{uid}, dans cet ordre) sont écrits dans un même batch : les
// règles Firestore évaluent les écritures d'un batch dans l'ordre, donc
// pseudos/{key} voit l'état d'avant batch (première réservation autorisée)
// et pseudoOwners/{uid} voit déjà le doc pseudos qui vient d'être créé juste
// avant lui. Si l'une des deux écritures est refusée, le batch entier échoue
// -- pas d'état à moitié réservé possible.
//
// La réservation elle-même reste en écriture create-only côté règles : même
// en cas de course entre deux joueurs sur le même pseudo au même instant, un
// seul des deux batchs peut réellement aboutir côté serveur.
export async function claimPseudo(uid, pseudo, appLocale = DEFAULT_LOCALE) {
  const trimmed = pseudo.trim()

  if (!PSEUDO_PATTERN.test(trimmed)) {
    throw new InvalidPseudoError(translate(appLocale, 'pseudoErrors.invalidCharset'))
  }

  const key = pseudoKeyFor(trimmed)
  const pseudoRef = doc(db, 'pseudos', key)
  const ownerRef = doc(db, 'pseudoOwners', uid)

  const [existingPseudo, existingOwner] = await Promise.all([getDoc(pseudoRef), getDoc(ownerRef)])

  if (existingPseudo.exists()) {
    if (existingPseudo.data().uid === uid) return trimmed
    throw new PseudoTakenError(translate(appLocale, 'pseudoErrors.taken', { pseudo: trimmed }))
  }

  if (existingOwner.exists() && existingOwner.data().pseudoKey !== key) {
    throw new PseudoAlreadyClaimedError(
      translate(appLocale, 'pseudoErrors.alreadyClaimed', { pseudo: existingOwner.data().pseudo })
    )
  }

  try {
    const batch = writeBatch(db)
    batch.set(pseudoRef, { uid, pseudo: trimmed, createdAt: serverTimestamp() })
    batch.set(ownerRef, { pseudoKey: key, pseudo: trimmed, claimedAt: serverTimestamp() })
    await batch.commit()
  } catch {
    // Soit quelqu'un d'autre vient de prendre ce pseudo entre notre lecture
    // et notre écriture (règle pseudos refusée), soit une course sur
    // pseudoOwners (rare : deux réservations quasi simultanées pour le même
    // uid) -- dans les deux cas le batch entier est rejeté par les règles.
    throw new PseudoTakenError(translate(appLocale, 'pseudoErrors.justTaken', { pseudo: trimmed }))
  }

  return trimmed
}
