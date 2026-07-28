# LoL Champion Guesser — Game Design Document (POC)

## Concept
Deviner un champion de League of Legends à partir de son artwork officiel, révélé progressivement au fil des tentatives (dépixelisation).

---

## Modes de jeu

| Mode | Description |
|---|---|
| **Quotidien** | Un champion unique par jour, identique pour tous les joueurs (change à minuit, heure serveur/UTC à définir techniquement). Rejouable librement pour le POC (pas de verrou). |
| **Illimité** | Champion aléatoire à chaque nouvelle partie. |

---

## Déroulement d'une partie

- **5 tentatives** maximum
- Le joueur répond via une **liste déroulante / autocomplete** listant les noms exacts des champions (pas de champ libre)
- Le pool de champions couvre **l'intégralité du roster** (170+ champions), via l'API **Data Dragon** de Riot Games

### À chaque échec : dépixelisation + indice révélé

| Tentative ratée | Indice révélé |
|---|---|
| 1 | Date de sortie du champion |
| 2 | Rôle / classe (Tank, Mage, Assassin...) |
| 3 | Région |
| 4 | Type d'attaque (mêlée / distance) |
| 5 (dernière) | Première lettre du nom **+** Genre de ressource (Mana, Énergie...) |

L'image se dépixelise d'un cran supplémentaire à chaque échec, en parallèle de la révélation des indices.

---

## Fin de partie

### Victoire
- Confirmation visuelle (image nette révélée)
- Bouton de partage type Wordle : **grille d'emojis** représentant le nombre de tentatives / la progression, copiable dans le presse-papier

### Défaite (5 tentatives épuisées)
- Splash art complet affiché en pleine résolution
- Nom du champion révélé
- Bouton de partage disponible également (grille d'emojis)

---

## Hors scope pour le POC
- Pas de système de score, streak ou statistiques persistantes
- Pas de verrou anti-rejeu sur le défi quotidien (localStorage réservé à une itération future)
- Pas de filtres par région/rôle sur le pool de champions

---

## Notes techniques (pour rappel, à détailler en phase technique)
- Site 100% statique (contrainte GitHub Pages) → toute la logique (pixelisation Canvas, sélection du champion du jour, indices) tourne côté client
- Données champions récupérées via Data Dragon (région, rôle, ressource, type d'attaque, année de sortie déjà disponibles dans l'API — pas de base de données à maintenir manuellement)
- Sélection du défi quotidien : seed déterministe basée sur la date (ex: hash de la date → index dans la liste des champions), identique pour tous les joueurs sans backend
