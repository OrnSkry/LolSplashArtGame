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

export async function fetchChampions(version, locale = 'fr_FR') {
  const res = await fetch(championListUrl(version, locale))
  if (!res.ok) throw new Error(`Impossible de récupérer les champions (${res.status})`)
  const data = await res.json()
  return Object.values(data.data)
}

export function splashArtUrl(championId, skinNum = 0) {
  return `https://ddragon.leagueoflegends.com/cdn/img/champion/splash/${championId}_${skinNum}.jpg`
}

export function squareIconUrl(version, championId) {
  return `https://ddragon.leagueoflegends.com/cdn/${version}/img/champion/${championId}.png`
}
