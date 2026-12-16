import { useMemo, useState } from "react"

import {
  Footprints,
  Flame,
  Utensils,
  Dumbbell,
  HeartPulse,
  ChefHat,
} from "lucide-react"

import {
  AreaChart,
  Area,
  LineChart,
  Line,
  PieChart,
  Pie,
  Cell,
  XAxis,
  YAxis,
  CartesianGrid,
  Tooltip,
  Legend,
  ResponsiveContainer,
} from "recharts"

import {
  Card,
  CardContent,
  CardHeader,
  CardTitle,
  CardDescription,
} from "@/components/ui/card"

import { Skeleton } from "@/components/ui/skeleton"

import MetricCard from "@/components/analytics/MetricCard"
import DashboardFilters from "@/components/analytics/DashboardFilters"

import { useAnalytics } from "@/hooks/useAnalytics"

import {
  filterActivity,
  calculateMetrics,
  buildDailySeries,
  comparisonText,
  formatNumber,
  getPreviousRange,
} from "@/lib/analytics"

import type {
  AnalyticsDataset,
  DateRange,
} from "@/types/analytics"


function PersonalDashboard({
  data,
}: {
  data: AnalyticsDataset
}) {
  const [userId, setUserId] = useState(
    data.users.find((u) => u.has_data)?.user_id ?? ""
  )

  const [range, setRange] = useState<DateRange>(() => {
    const latestMeasurement = data.activity
      .filter((row) => row.user_id === userId && row.tiene_mediciones)
      .map((row) => row.fecha_local)
      .sort()
      .at(-1) ?? data.metadata.date_range.end
    const start = new Date(`${latestMeasurement}T00:00:00Z`)
    start.setUTCDate(start.getUTCDate() - 6)
    const recentStart = start.toISOString().slice(0, 10)
    return {
      start: recentStart < data.metadata.date_range.start
        ? data.metadata.date_range.start
        : recentStart,
      end: latestMeasurement,
    }
  })

  const rows = useMemo(
    () => filterActivity(data.activity, userId, range),
    [data.activity, userId, range]
  )

  const metrics = useMemo(
    () => calculateMetrics(rows, range),
    [rows, range]
  )

  const previousRange = useMemo(
    () => getPreviousRange(range, data.metadata.date_range.start),
    [data.metadata.date_range.start, range]
  )

  const previousMetrics = useMemo(() => {
    if (!previousRange) return null
    const previousRows = filterActivity(
      data.activity,
      userId,
      previousRange,
    )
    return calculateMetrics(previousRows, previousRange)
  }, [data.activity, previousRange, userId])

  const series = useMemo(
    () => buildDailySeries(rows, range),
    [rows, range]
  )

  const nutrition = [
    {
      name: "Proteínas",
      value: metrics.proteins,
      color: "#10b981",
    },
    {
      name: "Carbohidratos",
      value: metrics.carbohydrates,
      color: "#f59e0b",
    },
    {
      name: "Grasas",
      value: metrics.fats,
      color: "#8b5cf6",
    },
  ]

  const nutritionComplete = nutrition.every(
    (item) => item.value !== null
  )

  const nutritionData = nutrition.map((item) => ({
    ...item,
    value: item.value ?? 0,
  }))

  const nutritionTotal = nutritionData.reduce(
    (sum, item) => sum + item.value,
    0
  )

  const coverage = [
    {
      title: "Mediciones wearable",
      days: metrics.measurementDays,
      value: metrics.measurementCoverage,
      color: "#10b981",
    },
    {
      title: "Comidas registradas",
      days: metrics.mealDays,
      value: metrics.mealCoverage,
      color: "#f59e0b",
    },
    {
      title: "Sesiones deportivas",
      days: metrics.sessionDays,
      value: metrics.sessionCoverage,
      color: "#8b5cf6",
    },
  ]

  const hasSteps = series.some(
    (row) => row.steps !== null
  )

  const hasCalories = series.some(
    (row) =>
      row.activityCalories !== null ||
      row.recipeCalories !== null
  )

  const dateFormatter = (date: string) =>
    date.slice(5).split("-").reverse().join("/")

  return (
    <div className="space-y-6">

      {/* Encabezado */}

      <div>
        <h1 className="text-3xl font-bold tracking-tight">
          Resumen personal
        </h1>

        <p className="mt-1 text-muted-foreground">
          Explora tus patrones de actividad física y alimentación.
        </p>
      </div>


      {/* Filtros */}

      <DashboardFilters
        users={data.users}
        userId={userId}
        range={range}
        bounds={data.metadata.date_range}
        onUserChange={setUserId}
        onRangeChange={setRange}
      />

      <div className="rounded-lg border bg-emerald-50 px-4 py-3 text-sm text-emerald-950">
        {previousRange
          ? `Baseline descriptivo: período anterior de igual duración (${previousRange.start} a ${previousRange.end}). Las comparaciones consideran sólo observaciones válidas y no implican causalidad.`
          : "Selecciona un período con fechas anteriores disponibles para comparar contra un baseline descriptivo."}
      </div>

      {/* Indicadores */}

      <div className="grid gap-4 sm:grid-cols-2 xl:grid-cols-3">

        <MetricCard
          title="Pasos promedio diarios"
          value={formatNumber(metrics.averageSteps)}
          unit="pasos"
          description={`${metrics.validStepDays} días válidos · ${comparisonText(metrics.averageSteps, previousMetrics?.averageSteps ?? null)}`}
          icon={Footprints}
          color="text-emerald-600"
        />

        <MetricCard
          title="Calorías de actividad"
          value={formatNumber(metrics.activityCalories)}
          unit="kcal"
          description={comparisonText(metrics.activityCalories, previousMetrics?.activityCalories ?? null)}
          icon={Flame}
          color="text-emerald-600"
        />

        <MetricCard
          title="Calorías de recetas"
          value={formatNumber(metrics.recipeCalories)}
          unit="kcal"
          description={comparisonText(metrics.recipeCalories, previousMetrics?.recipeCalories ?? null)}
          icon={ChefHat}
          color="text-amber-600"
        />

        <MetricCard
          title="Comidas registradas"
          value={formatNumber(metrics.meals)}
          description={comparisonText(metrics.meals, previousMetrics?.meals ?? null)}
          icon={Utensils}
          color="text-amber-600"
        />

        <MetricCard
          title="Minutos de sesiones"
          value={formatNumber(metrics.activityMinutes)}
          unit="min"
          description={comparisonText(metrics.activityMinutes, previousMetrics?.activityMinutes ?? null)}
          icon={Dumbbell}
          color="text-violet-600"
        />

        <MetricCard
          title="Frecuencia cardíaca"
          value={formatNumber(metrics.averageHeartRate, 1)}
          unit="bpm"
          description={comparisonText(metrics.averageHeartRate, previousMetrics?.averageHeartRate ?? null)}
          icon={HeartPulse}
          color="text-rose-500"
        />

      </div>


      {/* Evolución de pasos */}

      <Card>
        <CardHeader>
          <CardTitle>Evolución de pasos diarios</CardTitle>

          <CardDescription>
            Pasos registrados por fecha local.
            Las interrupciones representan datos faltantes.
          </CardDescription>
        </CardHeader>

        <CardContent>
          <div className="h-[300px] w-full">

            {hasSteps ? (
              <ResponsiveContainer width="100%" height="100%">
                <AreaChart data={series}>

                  <CartesianGrid
                    strokeDasharray="3 3"
                    vertical={false}
                  />

                  <XAxis
                    dataKey="date"
                    tickFormatter={dateFormatter}
                    fontSize={11}
                    minTickGap={25}
                  />

                  <YAxis fontSize={11} />

                  <Tooltip
                    formatter={(value) =>
                      [
                        formatNumber(Number(value)),
                        "Pasos",
                      ]
                    }
                  />

                  <Area
                    type="linear"
                    dataKey="steps"
                    stroke="#10b981"
                    fill="#10b981"
                    fillOpacity={0.12}
                    strokeWidth={2}
                    connectNulls={false}
                    dot={{ r: 2 }}
                    activeDot={{ r: 5 }}
                  />

                </AreaChart>
              </ResponsiveContainer>
            ) : (
              <EmptyChart />
            )}

          </div>
        </CardContent>
      </Card>


      {/* Evolución de calorías */}

      <Card>
        <CardHeader>
          <CardTitle>
            Actividad y nutrición
          </CardTitle>

          <CardDescription>
            Comparación descriptiva de calorías estimadas.
            No representa balance energético.
          </CardDescription>
        </CardHeader>

        <CardContent>
          <div className="h-[300px] w-full">

            {hasCalories ? (
              <ResponsiveContainer width="100%" height="100%">

                <LineChart data={series}>

                  <CartesianGrid
                    strokeDasharray="3 3"
                    vertical={false}
                  />

                  <XAxis
                    dataKey="date"
                    tickFormatter={dateFormatter}
                    fontSize={11}
                    minTickGap={25}
                  />

                  <YAxis fontSize={11} />

                  <Tooltip />

                  <Legend />

                  <Line
                    type="linear"
                    dataKey="activityCalories"
                    name="Actividad (kcal)"
                    stroke="#10b981"
                    strokeWidth={2}
                    dot={{ r: 2 }}
                    connectNulls={false}
                  />

                  <Line
                    type="linear"
                    dataKey="recipeCalories"
                    name="Recetas (kcal)"
                    stroke="#f59e0b"
                    strokeWidth={2}
                    dot={{ r: 2 }}
                    connectNulls={false}
                  />

                </LineChart>

              </ResponsiveContainer>
            ) : (
              <EmptyChart />
            )}

          </div>
        </CardContent>
      </Card>


      <div className="grid gap-4 lg:grid-cols-2">

        {/* Macronutrientes */}

        <Card>
          <CardHeader>
            <CardTitle>
              Distribución de macronutrientes
            </CardTitle>

            <CardDescription>
              Distribución por gramos registrados.
            </CardDescription>
          </CardHeader>

          <CardContent>
            <div className="h-[270px] w-full">

              {nutritionComplete && nutritionTotal > 0 ? (

                <ResponsiveContainer width="100%" height="100%">
                  <PieChart>

                    <Pie
                      data={nutritionData}
                      dataKey="value"
                      nameKey="name"
                      innerRadius={65}
                      outerRadius={95}
                      paddingAngle={3}
                    >
                      {nutritionData.map((item) => (
                        <Cell
                          key={item.name}
                          fill={item.color}
                        />
                      ))}
                    </Pie>

                    <Tooltip
                      formatter={(value) =>
                        `${formatNumber(Number(value), 1)} g`
                      }
                    />

                    <Legend />

                  </PieChart>
                </ResponsiveContainer>

              ) : (
                <EmptyChart />
              )}

            </div>
          </CardContent>
        </Card>


        {/* Cobertura */}

        <Card>
          <CardHeader>
            <CardTitle>Cobertura de datos</CardTitle>

            <CardDescription>
              Disponibilidad durante los {metrics.totalDays} días
              seleccionados.
            </CardDescription>
          </CardHeader>

          <CardContent className="space-y-6">

            {coverage.map((item) => (

              <div key={item.title} className="space-y-2">

                <div className="flex justify-between text-sm">

                  <span className="font-medium">
                    {item.title}
                  </span>

                  <span className="tabular-nums">
                    {formatNumber(item.value, 1)}%
                  </span>

                </div>

                <div className="h-2 overflow-hidden rounded-full bg-slate-100">

                  <div
                    className="h-full rounded-full transition-all"
                    style={{
                      width: `${item.value ?? 0}%`,
                      backgroundColor: item.color,
                    }}
                  />

                </div>

                <p className="text-xs text-muted-foreground">
                  {item.days} de {metrics.totalDays} días
                  con información
                </p>

              </div>

            ))}

            <div className="rounded-lg bg-slate-50 p-3 text-xs text-slate-600">
              La ausencia de registros no implica ausencia
              de actividad física o alimentación.
            </div>

          </CardContent>
        </Card>

      </div>


      {/* Trazabilidad */}

      <footer className="flex flex-wrap justify-between gap-2 border-t pt-4 text-xs text-muted-foreground">

        <span>
          Fuente: {data.metadata.source}
        </span>

        <span>
          Versión: {data.metadata.schema_version}
        </span>

        <span>
          Actualización: {
            new Date(data.metadata.exported_at)
              .toLocaleDateString("es-CL")
          }
        </span>

        <span className="font-mono">
          SHA-256: {data.metadata.dataset_sha256.slice(0, 16)}…
        </span>

        <span className="w-full">
          Identificadores seudónimos; el portal no constituye autenticación ni entregará recomendaciones clínicas.
        </span>

      </footer>

    </div>
  )
}


function EmptyChart() {
  return (
    <div className="flex h-full items-center justify-center rounded-lg border border-dashed text-sm text-muted-foreground">
      Sin información suficiente para el período seleccionado.
    </div>
  )
}


export default function OverviewPage() {

  const { data, loading, error } = useAnalytics()

  if (loading) {
    return (
      <div className="space-y-6">

        <Skeleton className="h-10 w-64" />
        <Skeleton className="h-28 w-full" />

        <div className="grid gap-4 sm:grid-cols-2 xl:grid-cols-3">
          {Array.from({ length: 6 }, (_, i) => (
            <Skeleton key={i} className="h-32 w-full" />
          ))}
        </div>

        <Skeleton className="h-80 w-full" />

      </div>
    )
  }

  if (error || !data) {
    return (
      <Card>
        <CardHeader>
          <CardTitle>Error al cargar los datos</CardTitle>
        </CardHeader>

        <CardContent className="space-y-2">

          <p className="text-sm text-red-600">
            {error ?? "Dataset no disponible"}
          </p>

          <p className="text-sm text-muted-foreground">
            Verifica que los JSON existan en public/data/.
          </p>

        </CardContent>
      </Card>
    )
  }

  return <PersonalDashboard data={data} />
}