import type {
  UserProfile,
  DateRange,
} from "@/types/analytics"

import { Button } from "@/components/ui/button"

interface DashboardFiltersProps {
  users: UserProfile[]
  userId: string
  range: DateRange
  bounds: DateRange
  onUserChange: (userId: string) => void
  onRangeChange: (range: DateRange) => void
}

export default function DashboardFilters({
  users,
  userId,
  range,
  bounds,
  onUserChange,
  onRangeChange,
}: DashboardFiltersProps) {

  function selectPeriod(days: number) {
    const start = new Date(`${bounds.end}T00:00:00Z`)
    start.setUTCDate(start.getUTCDate() - days + 1)

    const calculatedStart = start.toISOString().slice(0, 10)

    onRangeChange({
      start:
        calculatedStart < bounds.start
          ? bounds.start
          : calculatedStart,
      end: bounds.end,
    })
  }

  const inputClass =
    "h-10 w-full rounded-lg border bg-white px-3 text-sm"

  return (
    <div className="space-y-4 rounded-xl border bg-white p-4">

      <div className="grid gap-4 md:grid-cols-3">

        <label className="space-y-2">
          <span className="text-sm font-medium">
            Perfil
          </span>

          <select
            className={inputClass}
            value={userId}
            onChange={(e) =>
              onUserChange(e.target.value)
            }
          >
            {users
              .filter((user) => user.has_data)
              .map((user) => (
                <option
                  key={user.user_id}
                  value={user.user_id}
                >
                  {user.display_name}
                </option>
              ))}
          </select>
        </label>

        <label className="space-y-2">
          <span className="text-sm font-medium">
            Fecha inicial
          </span>

          <input
            className={inputClass}
            type="date"
            min={bounds.start}
            max={range.end}
            value={range.start}
            onChange={(e) => {
              const start = e.target.value

              if (
                start &&
                start >= bounds.start &&
                start <= range.end
              ) {
                onRangeChange({ ...range, start })
              }
            }}
          />
        </label>

        <label className="space-y-2">
          <span className="text-sm font-medium">
            Fecha final
          </span>

          <input
            className={inputClass}
            type="date"
            min={range.start}
            max={bounds.end}
            value={range.end}
            onChange={(e) => {
              const end = e.target.value

              if (
                end &&
                end >= range.start &&
                end <= bounds.end
              ) {
                onRangeChange({ ...range, end })
              }
            }}
          />
        </label>

      </div>

      <div className="flex flex-wrap gap-2">
        {[7, 14, 30].map((days) => (
          <Button
            key={days}
            variant="outline"
            size="sm"
            onClick={() => selectPeriod(days)}
          >
            Últimos {days} días
          </Button>
        ))}

        <Button
          variant="outline"
          size="sm"
          onClick={() => onRangeChange(bounds)}
        >
          Todo el período
        </Button>
      </div>

    </div>
  )
}