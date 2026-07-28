# LoL Champion Guesser — Architecture technique (POC)

## Stack retenue
- **React + Vite** — composants pour gérer les états multiples du jeu, build statique natif
- **Tailwind CSS** — styling rapide, cohérent avec l'usage de Claude Code
- **Data Dragon (Riot Games)** — source des données champions et splash arts, pas de clé API requise
- **GitHub Pages + GitHub Actions** — hébergement et déploiement automatique

Aucun backend : toute la logique (pixelisation, sélection du défi du jour, indices) tourne côté client.

---

## Prérequis
1. Node.js 18+ installé
2. Git + compte GitHub
3. Claude Code installé :
   ```bash
   npm install -g @anthropic-ai/claude-code
   ```
   ou installeur natif (macOS/Linux/WSL) :
   ```bash
   curl -fsSL claude.ai/install.sh | bash
   ```
4. Dans le dossier du projet, lancer `claude` pour démarrer une session

---

## Structure de projet

```
lol-guesser/
├── public/
├── src/
│   ├── main.jsx
│   ├── App.jsx
│   ├── components/
│   │   ├── GameBoard.jsx        # image + niveau de pixelisation
│   │   ├── GuessInput.jsx       # autocomplete / liste déroulante
│   │   ├── HintsPanel.jsx       # indices révélés
│   │   ├── ResultModal.jsx      # écran victoire/défaite
│   │   ├── ShareButton.jsx      # grille emoji + copie presse-papier
│   │   └── ModeToggle.jsx       # switch quotidien / illimité
│   ├── hooks/
│   │   ├── useChampionData.js   # fetch + cache Data Dragon
│   │   ├── useDailyChampion.js  # sélection déterministe du défi du jour
│   │   └── useGameState.js      # tentatives, indices, statut de partie
│   ├── lib/
│   │   ├── pixelate.js          # pixelisation via Canvas
│   │   ├── dataDragon.js        # helpers d'appel API Riot
│   │   └── seed.js              # seed basé sur la date
│   └── styles/index.css
├── .github/workflows/deploy.yml
├── vite.config.js
├── tailwind.config.js
└── package.json
```

---

## Flux de données

1. `useChampionData` récupère la version du patch courant puis la liste complète des champions (nom, région, rôle, ressource, type d'attaque, année, splash art)
2. `useDailyChampion` transforme la date du jour en seed déterministe → même champion pour tous les joueurs, sans backend
3. `useGameState` gère les 5 tentatives et révèle les indices dans l'ordre : date de sortie → rôle/classe → région → type d'attaque → (lettre + ressource)
4. `pixelate.js` dessine le splash art sur un canvas en basse résolution puis le remet à l'échelle sans lissage (`imageSmoothingEnabled = false`)
5. `GuessInput` filtre les noms de champions en temps réel
6. `ShareButton` génère une grille d'emojis représentant la partie et la copie dans le presse-papier

---

## Déploiement

- `vite.config.js` : `base: '/nom-du-repo/'`
- Workflow GitHub Actions déclenché sur push vers `main` : `npm run build` puis déploiement de `dist/` via `actions/deploy-pages`
- Repo GitHub → Settings → Pages → Source = "GitHub Actions"

---

## Premier prompt pour Claude Code

À lancer une fois `claude` démarré dans un dossier vide :

```
Crée un projet React + Vite + Tailwind CSS pour un jeu web nommé "LoL Champion Guesser".

Concept : deviner un champion de League of Legends à partir de son artwork officiel,
révélé progressivement (dépixelisation) au fil de 5 tentatives maximum.

Mets en place la structure suivante :
- src/components/ : GameBoard, GuessInput, HintsPanel, ResultModal, ShareButton, ModeToggle
- src/hooks/ : useChampionData, useDailyChampion, useGameState
- src/lib/ : pixelate.js, dataDragon.js, seed.js

Pour l'instant, je veux juste le squelette fonctionnel :
1. useChampionData qui fetch la liste des champions depuis l'API Data Dragon
   (https://ddragon.leagueoflegends.com/api/versions.json pour la version,
   puis https://ddragon.leagueoflegends.com/cdn/{version}/data/fr_FR/champion.json)
2. Affichage basique de la liste des champions récupérés pour valider que le fetch fonctionne
3. Configuration Tailwind fonctionnelle
4. vite.config.js prêt pour un déploiement GitHub Pages (base configurable)

Ne code pas encore la logique de jeu complète, on avancera étape par étape ensuite.
```

Une fois ce squelette validé, les prochaines étapes seront : la logique de pixelisation Canvas, puis le système de tentatives/indices, puis le mode quotidien, puis le partage.
