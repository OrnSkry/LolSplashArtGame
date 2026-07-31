export const DDRAGON_LOCALES = {
  fr: 'fr_FR',
  en: 'en_US',
}

export const translations = {
  fr: {
    app: {
      subtitle: 'Devine le champion à partir de son splash art',
      footerDisclaimer:
        "Ce site n'est affilié, associé, autorisé, approuvé par, ou de quelque manière que ce soit officiellement lié à Riot Games, Inc. Riot Games, League of Legends et PvP.net sont des marques ou des marques déposées de Riot Games, Inc.",
    },
    modeToggle: {
      freeplay: 'Mode libre',
      daily: 'Défi du jour',
    },
    skinMode: {
      base: 'Splash de base',
      skins: 'Skins',
    },
    common: {
      loadingChampions: 'Chargement des champions...',
      loadingError: 'Erreur lors du chargement : {{message}}',
      loadingImage: "Chargement de l'image...",
      imageLoadFailed: 'Impossible de charger le splash art',
    },
    guessInput: {
      placeholder: 'Nom du champion...',
    },
    game: {
      attempts: 'Tentatives : {{used}} / {{max}}',
      won: "🎉 Bravo, c'était bien {{name}} !",
      lost: "💀 Perdu, c'était {{name}}.",
      wrongGuess: "❌ {{name}} n'est pas le bon champion, réessaie.",
    },
    freeplay: {
      newChampion: 'Nouveau champion',
      loadingSkin: 'Chargement du skin...',
      skinError: 'Erreur lors du chargement des skins : {{message}}',
    },
    hints: {
      releaseDate: 'Date de sortie',
      role: 'Rôle',
      region: 'Région',
      attackType: "Type d'attaque",
      firstLetterResource: 'Première lettre & ressource',
      unavailable: 'Indice indisponible',
      ranged: 'Distance',
      melee: 'Mêlée',
      noResource: 'Aucune',
    },
    daily: {
      championProgress: 'Champion {{current}} / {{total}}',
      preparing: 'Préparation du défi du jour...',
      nextChampion: 'Champion suivant',
      roundTimer: '⏱ {{seconds}}s — réponds vite pour éviter le malus de temps',
    },
    dailySummary: {
      totalTime: 'Temps total : {{time}} — défi déjà joué aujourd\'hui',
      championLabel: 'Champion {{index}}',
    },
    dailyLeaderboard: {
      title: 'Classement du {{date}}',
      unavailable: 'Classement indisponible pour le moment.',
      loading: 'Chargement du classement...',
      empty: "Personne n'a encore joué aujourd'hui, sois le premier !",
    },
    pseudoEntry: {
      prompt: 'Choisis un pseudo pour le défi du jour et le classement.',
      placeholder: 'Ton pseudo...',
      submitting: 'Vérification...',
      submit: 'Lancer le défi du jour',
    },
    pseudoErrors: {
      taken: 'Le pseudo "{{pseudo}}" est déjà pris, choisis-en un autre.',
      justTaken: 'Le pseudo "{{pseudo}}" vient d\'être pris, choisis-en un autre.',
      alreadyClaimed: 'Tu as déjà réservé le pseudo "{{pseudo}}" : utilise-le pour lancer le défi.',
      invalidCharset: 'Le pseudo ne peut contenir que des lettres, chiffres, tirets et underscores (sans espace).',
    },
    adBlocker: {
      title: 'Bloqueur de publicité détecté',
      body1:
        "Un bloqueur de publicité ou une protection anti-pistage (uBlock, AdBlock, protection renforcée du navigateur...) semble empêcher la connexion au classement. Ton score ne pourra pas être sauvegardé ni apparaître dans le classement du jour tant qu'il est actif.",
      body2:
        'Désactive-le pour ce site puis recharge la page. Tu peux aussi continuer sans : le défi reste jouable, mais ton résultat restera uniquement sur cet appareil.',
      dismiss: "J'ai compris",
    },
    dataDragon: {
      versionsError: 'Impossible de récupérer les versions Data Dragon ({{status}})',
      championsError: 'Impossible de récupérer les champions ({{status}})',
      detailError: 'Impossible de récupérer les skins de {{championId}} ({{status}})',
    },
  },
  en: {
    app: {
      subtitle: 'Guess the champion from its splash art',
      footerDisclaimer:
        "This site is not affiliated, associated, authorized, endorsed by, or in any way officially connected with Riot Games, Inc. Riot Games, League of Legends, and PvP.net are trademarks or registered trademarks of Riot Games, Inc.",
    },
    modeToggle: {
      freeplay: 'Free play',
      daily: 'Daily challenge',
    },
    skinMode: {
      base: 'Base splash',
      skins: 'Skins',
    },
    common: {
      loadingChampions: 'Loading champions...',
      loadingError: 'Error while loading: {{message}}',
      loadingImage: 'Loading image...',
      imageLoadFailed: 'Unable to load the splash art',
    },
    guessInput: {
      placeholder: 'Champion name...',
    },
    game: {
      attempts: 'Attempts: {{used}} / {{max}}',
      won: '🎉 Nice, it was {{name}}!',
      lost: '💀 Lost, it was {{name}}.',
      wrongGuess: "❌ {{name}} isn't the right champion, try again.",
    },
    freeplay: {
      newChampion: 'New champion',
      loadingSkin: 'Loading skin...',
      skinError: 'Error while loading skins: {{message}}',
    },
    hints: {
      releaseDate: 'Release date',
      role: 'Role',
      region: 'Region',
      attackType: 'Attack type',
      firstLetterResource: 'First letter & resource',
      unavailable: 'Hint unavailable',
      ranged: 'Ranged',
      melee: 'Melee',
      noResource: 'None',
    },
    daily: {
      championProgress: 'Champion {{current}} / {{total}}',
      preparing: "Preparing today's challenge...",
      nextChampion: 'Next champion',
      roundTimer: '⏱ {{seconds}}s — answer fast to avoid the time penalty',
    },
    dailySummary: {
      totalTime: 'Total time: {{time}} — challenge already played today',
      championLabel: 'Champion {{index}}',
    },
    dailyLeaderboard: {
      title: 'Leaderboard for {{date}}',
      unavailable: 'Leaderboard unavailable right now.',
      loading: 'Loading leaderboard...',
      empty: 'No one has played today yet, be the first!',
    },
    pseudoEntry: {
      prompt: 'Choose a nickname for the daily challenge and leaderboard.',
      placeholder: 'Your nickname...',
      submitting: 'Checking...',
      submit: 'Start the daily challenge',
    },
    pseudoErrors: {
      taken: 'The nickname "{{pseudo}}" is already taken, pick another one.',
      justTaken: 'The nickname "{{pseudo}}" was just taken, pick another one.',
      alreadyClaimed: 'You already claimed the nickname "{{pseudo}}": use it to start the challenge.',
      invalidCharset: 'The nickname can only contain letters, numbers, hyphens and underscores (no spaces).',
    },
    adBlocker: {
      title: 'Ad blocker detected',
      body1:
        "An ad blocker or anti-tracking protection (uBlock, AdBlock, enhanced browser protection...) seems to be preventing the connection to the leaderboard. Your score won't be saved or appear in today's leaderboard while it's active.",
      body2:
        "Disable it for this site and reload the page. You can also keep playing without it: the challenge stays playable, but your result will only stay on this device.",
      dismiss: 'Got it',
    },
    dataDragon: {
      versionsError: 'Unable to fetch Data Dragon versions ({{status}})',
      championsError: 'Unable to fetch champions ({{status}})',
      detailError: 'Unable to fetch skins for {{championId}} ({{status}})',
    },
  },
}

export const SUPPORTED_LOCALES = Object.keys(translations)
export const DEFAULT_LOCALE = 'fr'

function resolvePath(obj, path) {
  return path.split('.').reduce((acc, key) => (acc == null ? acc : acc[key]), obj)
}

export function translate(locale, key, vars) {
  const dict = translations[locale] || translations[DEFAULT_LOCALE]
  const template = resolvePath(dict, key) ?? resolvePath(translations[DEFAULT_LOCALE], key) ?? key

  if (!vars) return template
  return Object.entries(vars).reduce(
    (str, [name, value]) => str.replaceAll(`{{${name}}}`, String(value)),
    template
  )
}

export function detectLocale() {
  if (typeof navigator === 'undefined') return DEFAULT_LOCALE
  const lang = (navigator.language || '').slice(0, 2).toLowerCase()
  return SUPPORTED_LOCALES.includes(lang) ? lang : DEFAULT_LOCALE
}
