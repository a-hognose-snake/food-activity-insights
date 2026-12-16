import { Activity, UserRound, ShieldCheck } from "lucide-react"
import { Button } from "@/components/ui/button"
import {
  Card,
  CardContent,
  CardDescription,
  CardHeader,
  CardTitle,
} from "@/components/ui/card"

type Role = "user" | "admin"

interface LoginPageProps {
  onLogin: (role: Role) => void
}

export default function LoginPage({ onLogin }: LoginPageProps) {
  return (
    <main className="flex min-h-screen items-center justify-center bg-slate-50 p-6">
      <div className="w-full max-w-md space-y-8">

        <div className="flex flex-col items-center text-center">
          <div className="mb-4 rounded-xl bg-slate-900 p-3 text-white">
            <Activity size={32} />
          </div>

          <h1 className="text-2xl font-bold tracking-tight">
            Food & Activity Insights
          </h1>

          <p className="mt-2 text-sm text-muted-foreground">
            Actividad física, nutrición y analítica de datos.
          </p>
        </div>

        <Card>
          <CardHeader className="text-center">
            <CardTitle className="text-xl">
              Bienvenido
            </CardTitle>

            <CardDescription>
              Selecciona un perfil para explorar la plataforma.
            </CardDescription>
          </CardHeader>

          <CardContent className="space-y-3">

            <Button
              variant="outline"
              className="h-auto w-full justify-start gap-4 p-4"
              onClick={() => onLogin("user")}
            >
              <UserRound className="size-6 shrink-0" />

              <div className="text-left whitespace-normal">
                <div className="font-semibold">
                  Portal de usuario
                </div>
                <div className="text-xs text-muted-foreground">
                  Actividad, nutrición, sesiones y cobertura.
                </div>
              </div>
            </Button>

            <Button
              variant="outline"
              className="h-auto w-full justify-start gap-4 p-4"
              onClick={() => onLogin("admin")}
            >
              <ShieldCheck className="size-6 shrink-0" />

              <div className="text-left whitespace-normal">
                <div className="font-semibold">
                  Portal de administrador
                </div>
                <div className="text-xs text-muted-foreground">
                  Volumen, calidad y trazabilidad histórica.
                </div>
              </div>
            </Button>

          </CardContent>
        </Card>

        <p className="text-center text-xs text-muted-foreground">
          Roles simulados · Sin autenticación ni datos personales · INF3862
        </p>

      </div>
    </main>
  )
}