// À implémenter : seed déterministe basé sur la date (ex: hash de la date -> index champion)
export function dateSeed(date = new Date()) {
  const dateString = date.toISOString().slice(0, 10)
  let hash = 0
  for (let i = 0; i < dateString.length; i++) {
    hash = (hash << 5) - hash + dateString.charCodeAt(i)
    hash |= 0
  }
  return Math.abs(hash)
}
