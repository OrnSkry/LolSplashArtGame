import { DDRAGON_LOCALES, DEFAULT_LOCALE, translate } from '../i18n/translations'

const VERSIONS_URL = 'https://ddragon.leagueoflegends.com/api/versions.json'

function ddragonLocale(appLocale) {
  return DDRAGON_LOCALES[appLocale] || DDRAGON_LOCALES[DEFAULT_LOCALE]
}

export async function fetchLatestVersion(appLocale = DEFAULT_LOCALE) {
  const res = await fetch(VERSIONS_URL)
  if (!res.ok) throw new Error(translate(appLocale, 'dataDragon.versionsError', { status: res.status }))
  const versions = await res.json()
  return versions[0]
}

export function championListUrl(version, appLocale = DEFAULT_LOCALE) {
  return `https://ddragon.leagueoflegends.com/cdn/${version}/data/${ddragonLocale(appLocale)}/champion.json`
}

const LEGACY_ID_PREFIX = 'Jade_'

export async function fetchChampions(version, appLocale = DEFAULT_LOCALE) {
  const res = await fetch(championListUrl(version, appLocale))
  if (!res.ok) throw new Error(translate(appLocale, 'dataDragon.championsError', { status: res.status }))
  const data = await res.json()
  // Certains champions ont une forme legacy/classique en plus de leur forme
  // actuelle, listée sous un id préfixé "Jade_" mais avec le même nom affiché.
  // On exclut ces formes du pool pour garder une seule entrée devinable par champion.
  return Object.values(data.data).filter((champion) => !champion.id.startsWith(LEGACY_ID_PREFIX))
}

export function splashArtUrl(championId, skinNum = 0) {
  return `https://ddragon.leagueoflegends.com/cdn/img/champion/splash/${championId}_${skinNum}.jpg`
}

export function squareIconUrl(version, championId) {
  return `https://ddragon.leagueoflegends.com/cdn/${version}/img/champion/${championId}.png`
}

export function championDetailUrl(version, championId, appLocale = DEFAULT_LOCALE) {
  return `https://ddragon.leagueoflegends.com/cdn/${version}/data/${ddragonLocale(appLocale)}/champion/${championId}.json`
}

// Le résumé de champion.json n'inclut pas les skins : il faut la fiche détaillée du champion.
export async function fetchChampionDetail(version, championId, appLocale = DEFAULT_LOCALE) {
  const res = await fetch(championDetailUrl(version, championId, appLocale))
  if (!res.ok) {
    throw new Error(translate(appLocale, 'dataDragon.detailError', { championId, status: res.status }))
  }
  const data = await res.json()
  return data.data[championId]
}

export function pickRandomSkin(skins) {
  // Les chromas apparaissent comme des entrées à part (avec parentSkin) mais
  // n'ont pas de splash art dédié : ils réutilisent celui du skin parent.
  const realSkins = skins.filter((skin) => skin.parentSkin === undefined)
  return realSkins[Math.floor(Math.random() * realSkins.length)]
}
