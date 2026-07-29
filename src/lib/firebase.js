import { initializeApp } from 'firebase/app'
import { getAuth, signInAnonymously } from 'firebase/auth'
import { getFirestore } from 'firebase/firestore'

const firebaseConfig = {
  apiKey: import.meta.env.VITE_FIREBASE_API_KEY,
  authDomain: import.meta.env.VITE_FIREBASE_AUTH_DOMAIN,
  projectId: import.meta.env.VITE_FIREBASE_PROJECT_ID,
  appId: import.meta.env.VITE_FIREBASE_APP_ID,
}

// initializeApp/getAuth valident la config de façon synchrone : sans
// VITE_FIREBASE_* (dev local sans .env.local, ou avant la configuration
// Firebase du projet), elles lèvent immédiatement. On isole ça pour que le
// reste du jeu (mode libre, boucle du défi du jour, cache local) continue de
// fonctionner sans backend configuré ; seul l'envoi/lecture du leaderboard
// échoue, proprement, côté appelant.
let auth = null
let db = null
let initError = null

try {
  const app = initializeApp(firebaseConfig)
  auth = getAuth(app)
  db = getFirestore(app)
} catch (err) {
  initError = err
}

export { auth, db }

let anonymousAuthPromise = null

// Connecte silencieusement le navigateur à un compte Firebase Anonymous Auth
// (aucun écran de connexion) : donne un uid stable pour sécuriser les
// écritures Firestore sans jamais demander de compte au joueur.
export function ensureAnonymousAuth() {
  if (initError) return Promise.reject(initError)
  if (auth.currentUser) return Promise.resolve(auth.currentUser)
  if (!anonymousAuthPromise) {
    anonymousAuthPromise = signInAnonymously(auth).then(({ user }) => user)
  }
  return anonymousAuthPromise
}
