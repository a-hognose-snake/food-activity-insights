import { useEffect, useState } from "react"
import { loadAnalytics } from "@/services/dataService"
import type { AnalyticsDataset } from "@/types/analytics"

export function useAnalytics() {
  const [data, setData] = useState<AnalyticsDataset | null>(null)
  const [loading, setLoading] = useState(true)
  const [error, setError] = useState<string | null>(null)

  useEffect(() => {
    let active = true

    loadAnalytics()
      .then((dataset) => {
        if (active) {
          setData(dataset)
          setError(null)
        }
      })
      .catch((err: unknown) => {
        if (active) {
          setError(
            err instanceof Error
              ? err.message
              : "Error al cargar los datos"
          )
        }
      })
      .finally(() => {
        if (active) {
          setLoading(false)
        }
      })

    return () => {
      active = false
    }
  }, [])

  return { data, loading, error }
}