import type {
  AdminSummary,
  AnalyticsDataset,
  DailyActivity,
  DatasetMetadata,
  UserProfile,
} from "@/types/analytics"

async function fetchJSON<T>(filename: string): Promise<T> {
  const url = `${import.meta.env.BASE_URL}data/${filename}`

  const response = await fetch(url)

  if (!response.ok) {
    throw new Error(
      `No se pudo cargar ${filename}: HTTP ${response.status}`
    )
  }

  return response.json() as Promise<T>
}

let datasetPromise: Promise<AnalyticsDataset> | null = null

export function loadAnalytics(): Promise<AnalyticsDataset> {
  if (!datasetPromise) {
    datasetPromise = Promise.all([
      fetchJSON<UserProfile[]>("users.json"),
      fetchJSON<DailyActivity[]>("activity_daily.json"),
      fetchJSON<DatasetMetadata>("metadata.json"),
      fetchJSON<AdminSummary>("admin_summary.json"),
    ])
      .then(([users, activity, metadata, admin]) => ({
        users,
        activity,
        metadata,
        admin,
      }))
      .catch((error) => {
        datasetPromise = null
        throw error
      })
  }

  return datasetPromise
}