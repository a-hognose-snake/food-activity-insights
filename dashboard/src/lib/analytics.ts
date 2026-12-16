import type {
  DailyActivity,
  DateRange,
} from "@/types/analytics"

export function formatNumber(
  value: number | null,
  decimals = 0
): string {
  if (value === null || !Number.isFinite(value)) {
    return "—"
  }

  return value.toLocaleString("es-CL", {
    minimumFractionDigits: decimals,
    maximumFractionDigits: decimals,
  })
}

export function sumNullable(
  values: (number | null)[]
): number | null {
  const valid = values.filter(
    (v): v is number =>
      v !== null && Number.isFinite(v)
  )

  if (!valid.length) return null

  return valid.reduce((sum, v) => sum + v, 0)
}

export function meanNullable(
  values: (number | null)[]
): number | null {
  const valid = values.filter(
    (v): v is number =>
      v !== null && Number.isFinite(v)
  )

  if (!valid.length) return null

  return valid.reduce((sum, v) => sum + v, 0) / valid.length
}

export function getDates(range: DateRange): string[] {
  const dates: string[] = []

  const current = new Date(`${range.start}T00:00:00Z`)
  const end = new Date(`${range.end}T00:00:00Z`)

  while (current <= end) {
    dates.push(current.toISOString().slice(0, 10))
    current.setUTCDate(current.getUTCDate() + 1)
  }

  return dates
}

export function filterActivity(
  rows: DailyActivity[],
  userId: string,
  range: DateRange
): DailyActivity[] {
  return rows
    .filter(
      (row) =>
        row.user_id === userId &&
        row.fecha_local >= range.start &&
        row.fecha_local <= range.end
    )
    .sort((a, b) =>
      a.fecha_local.localeCompare(b.fecha_local)
    )
}

export function calculateMetrics(
  rows: DailyActivity[],
  range: DateRange
) {
  const totalDays = getDates(range).length

  const measurementDays = rows.filter(
    (row) => row.tiene_mediciones
  ).length

  const mealDays = rows.filter(
    (row) => row.tiene_comidas
  ).length

  const sessionDays = rows.filter(
    (row) => row.tiene_sesiones
  ).length

  const validStepDays = rows.filter(
    (row) =>
      row.tiene_mediciones &&
      row.pasos_totales !== null &&
      Number.isFinite(row.pasos_totales)
  )

  const heartRows = rows.filter(
    (row) =>
      row.fc_promedio !== null &&
      Number.isFinite(row.fc_promedio) &&
      row.mediciones_fc_validas !== null &&
      row.mediciones_fc_validas > 0
  )

  const heartCount = heartRows.reduce(
    (sum, row) =>
      sum + (row.mediciones_fc_validas ?? 0),
    0
  )

  const heartWeighted = heartRows.reduce(
    (sum, row) =>
      sum +
      (row.fc_promedio ?? 0) *
        (row.mediciones_fc_validas ?? 0),
    0
  )

  const coverage = (days: number) =>
    totalDays > 0 ? (days / totalDays) * 100 : null

  return {
    averageSteps: meanNullable(
      validStepDays.map((r) => r.pasos_totales)
    ),

    validStepDays: validStepDays.length,

    activityCalories: sumNullable(
      rows.map((r) => r.calorias_registradas)
    ),

    recipeCalories: sumNullable(
      rows.map((r) => r.calorias_ingeridas)
    ),

    meals: sumNullable(
      rows.map((r) => r.cantidad_comidas)
    ),

    activityMinutes: sumNullable(
      rows.map((r) => r.actividad_minutos)
    ),

    averageHeartRate:
      heartCount > 0
        ? heartWeighted / heartCount
        : null,

    proteins: sumNullable(
      rows.map((r) => r.proteinas_g)
    ),

    carbohydrates: sumNullable(
      rows.map((r) => r.carbohidratos_g)
    ),

    fats: sumNullable(
      rows.map((r) => r.grasas_g)
    ),

    totalDays,
    measurementDays,
    mealDays,
    sessionDays,

    measurementCoverage: coverage(measurementDays),
    mealCoverage: coverage(mealDays),
    sessionCoverage: coverage(sessionDays),
  }
}

export function getPreviousRange(
  range: DateRange,
  earliestDate: string,
): DateRange | null {
  const start = new Date(`${range.start}T00:00:00Z`)
  const end = new Date(`${range.end}T00:00:00Z`)
  const duration = Math.round(
    (end.getTime() - start.getTime()) / 86_400_000,
  ) + 1
  const previousEnd = new Date(start)
  previousEnd.setUTCDate(previousEnd.getUTCDate() - 1)
  const previousStart = new Date(previousEnd)
  previousStart.setUTCDate(previousStart.getUTCDate() - duration + 1)
  const previousRange = {
    start: previousStart.toISOString().slice(0, 10),
    end: previousEnd.toISOString().slice(0, 10),
  }

  return previousRange.start >= earliestDate ? previousRange : null
}

export function percentChange(
  current: number | null,
  baseline: number | null,
): number | null {
  if (
    current === null ||
    baseline === null ||
    !Number.isFinite(current) ||
    !Number.isFinite(baseline) ||
    baseline === 0
  ) {
    return null
  }

  return ((current - baseline) / baseline) * 100
}

export function comparisonText(
  current: number | null,
  baseline: number | null,
): string {
  const change = percentChange(current, baseline)
  if (change === null) return "Sin período comparable"
  const sign = change > 0 ? "+" : ""
  return `${sign}${formatNumber(change, 1)}% vs período anterior`
}

export function buildDailySeries(
  rows: DailyActivity[],
  range: DateRange
) {
  const byDate = new Map(
    rows.map((row) => [row.fecha_local, row])
  )

  return getDates(range).map((date) => {
    const row = byDate.get(date)

    return {
      date,
      steps: row?.pasos_totales ?? null,
      activityCalories: row?.calorias_registradas ?? null,
      recipeCalories: row?.calorias_ingeridas ?? null,
      minutes: row?.actividad_minutos ?? null,
      meals: row?.cantidad_comidas ?? null,
      hasMeasurements: row?.tiene_mediciones ?? false,
      hasMeals: row?.tiene_comidas ?? false,
      hasSessions: row?.tiene_sesiones ?? false,
    }
  })
}