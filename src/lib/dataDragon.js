const VERSIONS_URL = 'https://ddragon.leagueoflegends.com/api/versions.json'

export async function fetchLatestVersion() {
  const res = await fetch(VERSIONS_URL)
  if (!res.ok) throw new Error(`Impossible de récupérer les versions Data Dragon (${res.status})`)
  const versions = await res.json()
  return versions[0]
}

export function championListUrl(version, locale = 'fr_FR') {
  return `https://ddragon.leagueoflegends.com/cdn/${version}/data/${locale}/champion.json`
}

const LEGACY_ID_PREFIX = 'Jade_'

export async function fetchChampions(version, locale = 'fr_FR') {
  const res = await fetch(championListUrl(version, locale))
  if (!res.ok) throw new Error(`Impossible de récupérer les champions (${res.status})`)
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

export function championDetailUrl(version, championId, locale = 'fr_FR') {
  return `https://ddragon.leagueoflegends.com/cdn/${version}/data/${locale}/champion/${championId}.json`
}

// Le résumé de champion.json n'inclut pas les skins : il faut la fiche détaillée du champion.
export async function fetchChampionDetail(version, championId, locale = 'fr_FR') {
  const res = await fetch(championDetailUrl(version, championId, locale))
  if (!res.ok) throw new Error(`Impossible de récupérer les skins de ${championId} (${res.status})`)
  const data = await res.json()
  return data.data[championId]
}

export function pickRandomSkin(skins) {
  // Les chromas apparaissent comme des entrées à part (avec parentSkin) mais
  // n'ont pas de splash art dédié : ils réutilisent celui du skin parent.
  const realSkins = skins.filter((skin) => skin.parentSkin === undefined)
  return realSkins[Math.floor(Math.random() * realSkins.length)]
}
