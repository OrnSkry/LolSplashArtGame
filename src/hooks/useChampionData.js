import { useEffect, useState } from 'react'
import { fetchLatestVersion, fetchChampions } from '../lib/dataDragon'

export function useChampionData() {
  const [version, setVersion] = useState(null)
  const [champions, setChampions] = useState([])
  const [loading, setLoading] = useState(true)
  const [error, setError] = useState(null)

  useEffect(() => {
    let cancelled = false

    async function load() {
      try {
        setLoading(true)
        const latestVersion = await fetchLatestVersion()
        const championList = await fetchChampions(latestVersion)
        if (cancelled) return
        setVersion(latestVersion)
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
  }, [])

  return { version, champions, loading, error }
}
