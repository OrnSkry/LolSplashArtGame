import { doc, getDoc, serverTimestamp, setDoc } from 'firebase/firestore'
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
// verrou (voir firestore.rules). Écrit AVANT pseudos/{key}, en deux appels
// setDoc séquentiels (jamais un writeBatch/transaction) :
// - un get()/exists() de règle ne voit pas les écritures d'autres documents
//   encore "en vol" dans le même batch, donc faire les deux en une seule
//   opération atomique fait systématiquement échouer la validation croisée
//   (confirmé empiriquement -- une régression du patch précédent qui
//   bloquait TOUTE réservation, même légitime) ;
// - l'ordre pseudoOwners-puis-pseudos est nécessaire : dans l'autre sens, un
//   client qui ignore complètement ce fichier (Firestore brut) pourrait
//   simplement ne jamais écrire pseudoOwners et re-ouvrir N1 en entier.
//
// Repose sur la garantie Firestore qu'un create échoue si le document existe
// déjà : pseudoOwners/{uid} ne peut donc être créé qu'une seule fois, pour
// toujours, quel que soit le client. Cas limite accepté : si deux joueurs
// tout juste inscrits visent EXACTEMENT le même pseudo à la milliseconde
// près, l'un des deux peut réserver pseudoOwners avec succès puis échouer à
// créer pseudos/{key} (l'autre l'a pris entre-temps) -- son slot est alors
// définitivement perdu (pseudoOwners non modifiable). Probabilité négligeable
// en pratique vu l'échelle du jeu ; pas de solution propre sans Cloud
// Functions (plan Spark).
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

  // Si pseudoOwners existe déjà avec cette même clé, c'est une reprise après
  // un échec précédent entre les deux étapes : on ne le recrée pas (create
  // sur un doc existant échouerait de toute façon), on retente juste pseudos.
  if (!existingOwner.exists()) {
    try {
      await setDoc(ownerRef, { pseudoKey: key, pseudo: trimmed, claimedAt: serverTimestamp() })
    } catch {
      throw new PseudoTakenError(translate(appLocale, 'pseudoErrors.justTaken', { pseudo: trimmed }))
    }
  }

  try {
    await setDoc(pseudoRef, { uid, pseudo: trimmed, createdAt: serverTimestamp() })
  } catch {
    throw new PseudoTakenError(translate(appLocale, 'pseudoErrors.justTaken', { pseudo: trimmed }))
  }

  return trimmed
}
