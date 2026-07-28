# LolSplashArtGame

A quick game about guessing league of legends splasharts

## Concept

Deviner un champion de League of Legends à partir de son artwork officiel, révélé progressivement (dépixelisation) au fil de 5 tentatives maximum. Voir [game-design-doc.md](game-design-doc.md) et [architecture-technique.md](architecture-technique.md) pour le détail.

## Stack

React + Vite + Tailwind CSS, données via [Data Dragon](https://developer.riotgames.com/docs/lol#data-dragon) (Riot Games), déploiement statique sur GitHub Pages.

## Développement

```bash
npm install
npm run dev
```

## Build

```bash
npm run build
```

Le déploiement sur GitHub Pages est automatisé via `.github/workflows/deploy.yml` à chaque push sur `main`.
