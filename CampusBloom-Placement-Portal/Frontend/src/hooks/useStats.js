import { useEffect, useState } from 'react'
import { apiRequest } from '../services/api'

// Live numbers for the Home and About pages (null until loaded)
export default function useStats() {
  const [stats, setStats] = useState(null)

  useEffect(() => {
    let active = true
    apiRequest('/stats')
      .then((data) => active && setStats(data.stats))
      .catch(() => {})
    return () => {
      active = false
    }
  }, [])

  return stats
}
