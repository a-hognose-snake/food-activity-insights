import {
  Footprints,
  Flame,
  Utensils,
  Dumbbell,
} from "lucide-react"

import {
  Card,
  CardContent,
  CardHeader,
  CardTitle,
} from "@/components/ui/card"

const metrics = [
  {
    title: "Pasos promedio diarios",
    value: "—",
    description: "Días con mediciones válidas",
    icon: Footprints,
    color: "text-emerald-600",
  },
  {
    title: "Calorías de actividad",
    value: "—",
    description: "Estimación del wearable",
    icon: Flame,
    color: "text-emerald-600",
  },
  {
    title: "Comidas registradas",
    value: "—",
    description: "Recetas preparadas",
    icon: Utensils,
    color: "text-amber-600",
  },
  {
    title: "Minutos de sesiones",
    value: "—",
    description: "Actividad deportiva registrada",
    icon: Dumbbell,
    color: "text-violet-600",
  },
]

export default function OverviewPage() {
  return (
    <div className="space-y-6">

      <div>
        <h1 className="text-3xl font-bold tracking-tight">
          Resumen personal
        </h1>

        <p className="mt-1 text-muted-foreground">
          Explora tus patrones de actividad física y alimentación.
        </p>
      </div>

      <div className="grid gap-4 sm:grid-cols-2 xl:grid-cols-4">

        {metrics.map((metric) => (

          <Card key={metric.title}>

            <CardHeader className="flex flex-row items-center justify-between space-y-0">
              <CardTitle className="text-sm font-medium">
                {metric.title}
              </CardTitle>

              <metric.icon
                className={`size-5 shrink-0 ${metric.color}`}
              />
            </CardHeader>

            <CardContent>
              <div className="text-3xl font-bold">
                {metric.value}
              </div>

              <p className="mt-2 text-xs text-muted-foreground">
                {metric.description}
              </p>
            </CardContent>

          </Card>

        ))}

      </div>

      <div className="grid gap-4 lg:grid-cols-2">

        <Card>
          <CardHeader>
            <CardTitle>Evolución de actividad física</CardTitle>
          </CardHeader>
          <CardContent>
            <div className="flex h-64 items-center justify-center rounded-lg border border-dashed text-sm text-muted-foreground">
              Pendiente de conexión con Gold
            </div>
          </CardContent>
        </Card>

        <Card>
          <CardHeader>
            <CardTitle>Distribución nutricional</CardTitle>
          </CardHeader>
          <CardContent>
            <div className="flex h-64 items-center justify-center rounded-lg border border-dashed text-sm text-muted-foreground">
              Pendiente de conexión con Gold
            </div>
          </CardContent>
        </Card>

      </div>

      <Card>
        <CardHeader>
          <CardTitle>Cobertura de datos</CardTitle>
        </CardHeader>
        <CardContent>
          <p className="text-sm text-muted-foreground">
            Disponibilidad de mediciones, comidas y sesiones deportivas.
          </p>
        </CardContent>
      </Card>

    </div>
  )
}