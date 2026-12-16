import {
  CheckCircle2,
  Clock3,
  Database,
  Files,
  ShieldCheck,
  Users,
} from "lucide-react"
import {
  Bar,
  BarChart,
  CartesianGrid,
  ResponsiveContainer,
  Tooltip,
  XAxis,
  YAxis,
} from "recharts"

import MetricCard from "@/components/analytics/MetricCard"
import {
  Card,
  CardContent,
  CardDescription,
  CardHeader,
  CardTitle,
} from "@/components/ui/card"
import { Skeleton } from "@/components/ui/skeleton"
import { useAnalytics } from "@/hooks/useAnalytics"
import { formatNumber } from "@/lib/analytics"
import type { AnalyticsDataset } from "@/types/analytics"

function AdminDashboard({ data }: { data: AnalyticsDataset }) {
  const { admin, metadata } = data
  const coverage = [
    { label: "Mediciones", value: admin.source_coverage.measurements, color: "#10b981" },
    { label: "Comidas", value: admin.source_coverage.meals, color: "#f59e0b" },
    { label: "Sesiones", value: admin.source_coverage.sessions, color: "#8b5cf6" },
  ]
  const qualityFailures = admin.e2_pipeline.quality_controls.filter(
    (control) => control.diferencia !== 0 || control.estado !== "OK",
  )

  return (
    <div className="space-y-6">
      <div>
        <h1 className="text-3xl font-bold tracking-tight">Resumen de plataforma</h1>
        <p className="mt-1 text-muted-foreground">
          Volumen, cobertura y trazabilidad de la versión analítica publicada.
        </p>
      </div>

      <div className="grid gap-4 sm:grid-cols-2 xl:grid-cols-3">
        <MetricCard
          title="Usuarios con datos"
          value={formatNumber(admin.users_with_data)}
          description={`de ${formatNumber(admin.users)} perfiles del snapshot`}
          icon={Users}
          color="text-emerald-600"
        />
        <MetricCard
          title="Filas usuario-día"
          value={formatNumber(admin.records)}
          description={`${formatNumber(admin.observed_dates)} fechas observadas`}
          icon={Database}
          color="text-sky-600"
        />
        <MetricCard
          title="Mediciones Silver"
          value={formatNumber(admin.e2_pipeline.silver_measurements)}
          description={`${formatNumber(admin.e2_pipeline.silver_retention_pct, 2)}% de retención`}
          icon={Files}
          color="text-violet-600"
        />
        <MetricCard
          title="Duplicados eliminados"
          value={formatNumber(admin.e2_pipeline.duplicates_removed)}
          description="reintentos excedentes en la muestra E2"
          icon={ShieldCheck}
          color="text-amber-600"
        />
        <MetricCard
          title="Latencia promedio"
          value={formatNumber(admin.latency.average_hours, 2)}
          unit="h"
          description="sobre filas usuario-día con mediciones"
          icon={Clock3}
          color="text-rose-500"
        />
        <MetricCard
          title="Claves Gold duplicadas"
          value={formatNumber(admin.e2_pipeline.gold_duplicate_keys)}
          description={`${admin.e2_pipeline.gold_null_keys} claves nulas detectadas`}
          icon={CheckCircle2}
          color="text-emerald-600"
        />
      </div>

      <div className="grid gap-4 lg:grid-cols-2">
        <Card>
          <CardHeader>
            <CardTitle>Cobertura por fuente</CardTitle>
            <CardDescription>Filas usuario-día con al menos un registro del dominio.</CardDescription>
          </CardHeader>
          <CardContent>
            <div className="h-[280px]">
              <ResponsiveContainer width="100%" height="100%">
                <BarChart data={coverage} margin={{ left: 8, right: 8 }}>
                  <CartesianGrid strokeDasharray="3 3" vertical={false} />
                  <XAxis dataKey="label" fontSize={12} />
                  <YAxis fontSize={12} />
                  <Tooltip formatter={(value) => formatNumber(Number(value))} />
                  <Bar dataKey="value" name="Filas" fill="#0f766e" radius={[6, 6, 0, 0]} />
                </BarChart>
              </ResponsiveContainer>
            </div>
          </CardContent>
        </Card>

        <Card>
          <CardHeader>
            <CardTitle>Disponibilidad integrada</CardTitle>
            <CardDescription>Cobertura conjunta dentro de las {admin.records} filas observadas.</CardDescription>
          </CardHeader>
          <CardContent className="space-y-5">
            {[
              { label: "Actividad + nutrición", count: admin.source_coverage.activity_and_nutrition, color: "#0f766e" },
              { label: "Tres fuentes", count: admin.source_coverage.all_three_sources, color: "#7c3aed" },
            ].map(({ label, count, color }) => {
              const percentage = (count / admin.records) * 100
              return (
                <div key={label} className="space-y-2">
                  <div className="flex justify-between text-sm">
                    <span className="font-medium">{label}</span>
                    <span>{formatNumber(percentage, 1)}%</span>
                  </div>
                  <div className="h-2 overflow-hidden rounded-full bg-slate-100">
                    <div className="h-full rounded-full" style={{ width: `${percentage}%`, backgroundColor: color }} />
                  </div>
                  <p className="text-xs text-muted-foreground">{formatNumber(count)} de {formatNumber(admin.records)} filas</p>
                </div>
              )
            })}
            <div className="rounded-lg bg-slate-50 p-3 text-xs text-slate-600">
              Vista histórica: GitHub Pages no ejecuta un pipeline ni entrega telemetría en tiempo real.
            </div>
          </CardContent>
        </Card>
      </div>

      <Card>
        <CardHeader>
          <CardTitle>Controles de ingesta E2</CardTitle>
          <CardDescription>Validación histórica de recuentos entre origen y Bronze.</CardDescription>
        </CardHeader>
        <CardContent className="overflow-x-auto">
          <table className="w-full text-left text-sm">
            <thead className="border-b text-xs uppercase text-muted-foreground">
              <tr>
                <th className="py-3 pr-4">Fuente</th>
                <th className="py-3 pr-4">Ingresadas</th>
                <th className="py-3 pr-4">Esperadas</th>
                <th className="py-3 pr-4">Diferencia</th>
                <th className="py-3">Estado</th>
              </tr>
            </thead>
            <tbody>
              {admin.e2_pipeline.quality_controls.map((control) => (
                <tr key={control.tabla} className="border-b last:border-0">
                  <td className="py-3 pr-4 font-medium">{control.tabla}</td>
                  <td className="py-3 pr-4 tabular-nums">{formatNumber(control.filas_ingresadas)}</td>
                  <td className="py-3 pr-4 tabular-nums">{formatNumber(control.filas_esperadas)}</td>
                  <td className="py-3 pr-4 tabular-nums">{formatNumber(control.diferencia)}</td>
                  <td className="py-3"><span className={control.estado === "OK" ? "text-emerald-600" : "text-red-600"}>{control.estado}</span></td>
                </tr>
              ))}
            </tbody>
          </table>
          <p className="mt-3 text-xs text-muted-foreground">
            Resultado: {qualityFailures.length === 0 ? "todos los controles de recuento fueron satisfactorios" : `${qualityFailures.length} controles requieren revisión`}.
          </p>
        </CardContent>
      </Card>

      <footer className="grid gap-2 border-t pt-4 text-xs text-muted-foreground sm:grid-cols-2">
        <span>Período: {admin.date_range.start} a {admin.date_range.end}</span>
        <span>Snapshot: {new Date(metadata.exported_at).toLocaleDateString("es-CL")}</span>
        <span>Esquema: {metadata.schema_version}</span>
        <span className="font-mono">SHA-256: {metadata.dataset_sha256.slice(0, 16)}…</span>
        <span className="sm:col-span-2">Privacidad: {metadata.privacy}.</span>
      </footer>
    </div>
  )
}

export default function AdminOverviewPage() {
  const { data, loading, error } = useAnalytics()

  if (loading) {
    return <div className="space-y-6"><Skeleton className="h-10 w-72" /><div className="grid gap-4 sm:grid-cols-2 xl:grid-cols-3">{Array.from({ length: 6 }, (_, index) => <Skeleton key={index} className="h-32" />)}</div><Skeleton className="h-80" /></div>
  }

  if (error || !data) {
    return <Card><CardHeader><CardTitle>Error al cargar el resumen</CardTitle></CardHeader><CardContent className="text-sm text-red-600">{error ?? "Resumen no disponible"}</CardContent></Card>
  }

  return <AdminDashboard data={data} />
}
