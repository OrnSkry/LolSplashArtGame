import { collection, doc, getDocs, limit, orderBy, query, serverTimestamp, setDoc } from 'firebase/firestore'
import { db } from './firebase'

function entriesCollection(dateKey) {
  return collection(db, 'dailyChallenges', dateKey, 'entries')
}

// Écriture create-only : le doc est indexé par uid, donc une deuxième
// soumission le même jour par le même uid est rejetée par les règles
// Firestore (voir firestore.rules) plutôt que d'écraser le résultat.
export async function submitDailyResult(dateKey, uid, result) {
  await setDoc(doc(entriesCollection(dateKey), uid), {
    pseudo: result.pseudo,
    score: result.score,
    totalTimeMs: result.totalTimeMs,
    attempts: result.attempts,
    roundTimesMs: result.roundTimesMs,
    sortKey: result.sortKey,
    completedAt: serverTimestamp(),
  })
}

export async function fetchDailyLeaderboard(dateKey, maxEntries = 50) {
  const q = query(entriesCollection(dateKey), orderBy('sortKey'), limit(maxEntries))
  const snapshot = await getDocs(q)
  return snapshot.docs.map((docSnap) => ({ uid: docSnap.id, ...docSnap.data() }))
}
