import type { LucideIcon } from "lucide-react"

import {
  Card,
  CardContent,
  CardHeader,
  CardTitle,
} from "@/components/ui/card"

interface MetricCardProps {
  title: string
  value: string
  unit?: string
  description: string
  icon: LucideIcon
  color?: string
}

export default function MetricCard({
  title,
  value,
  unit,
  description,
  icon: Icon,
  color = "text-slate-600",
}: MetricCardProps) {
  return (
    <Card>
      <CardHeader className="flex flex-row items-center justify-between gap-2">
        <CardTitle className="text-sm font-medium">
          {title}
        </CardTitle>

        <Icon className={`size-5 shrink-0 ${color}`} />
      </CardHeader>

      <CardContent>
        <div className="flex items-baseline gap-2">
          <span className="text-3xl font-semibold tracking-tight tabular-nums">
            {value}
          </span>

          {unit && (
            <span className="text-sm text-muted-foreground">
              {unit}
            </span>
          )}
        </div>

        <p className="mt-2 text-xs text-muted-foreground">
          {description}
        </p>
      </CardContent>
    </Card>
  )
}