import { useEffect, useState } from 'react'
import { fetchLatestVersion, fetchChampions } from '../lib/dataDragon'

export function useChampionData(locale) {
  const [version, setVersion] = useState(null)
  const [champions, setChampions] = useState([])
  const [loading, setLoading] = useState(true)
  const [error, setError] = useState(null)

  useEffect(() => {
    let cancelled = false
    fetchLatestVersion(locale)
      .then((latestVersion) => {
        if (!cancelled) setVersion(latestVersion)
      })
      .catch((err) => {
        if (!cancelled) setError(err)
      })
    return () => {
      cancelled = true
    }
    // Version indépendante de la locale : on ne la refetch pas au changement de langue.
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [])

  useEffect(() => {
    if (!version) return
    let cancelled = false

    async function load() {
      try {
        setLoading(true)
        const championList = await fetchChampions(version, locale)
        if (cancelled) return
        setChampions(championList)
        setError(null)
      } catch (err) {
        if (!cancelled) setError(err)
      } finally {
        if (!cancelled) setLoading(false)
      }
    }

    load()
    return () => {
      cancelled = true
    }
  }, [version, locale])

  return { version, champions, loading, error }
}
