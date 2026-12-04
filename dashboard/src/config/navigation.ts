import {
  LayoutDashboard,
  Footprints,
  Utensils,
  Dumbbell,
  Watch,
  ShieldCheck,
  Users,
  Database,
  Workflow,
  Network,
  Gauge,
  Activity,
  RefreshCw,
} from "lucide-react"

export const userNavigation = [
  {
    title: "Resumen",
    path: "/user/overview",
    icon: LayoutDashboard,
  },
  {
    title: "Actividad física",
    path: "/user/activity",
    icon: Footprints,
  },
  {
    title: "Nutrición",
    path: "/user/nutrition",
    icon: Utensils,
  },
  {
    title: "Sesiones deportivas",
    path: "/user/sessions",
    icon: Dumbbell,
  },
  {
    title: "Calidad de mis datos",
    path: "/user/quality",
    icon: ShieldCheck,
  },
]

export const deviceNavigation = [
  {
    title: "Mis dispositivos",
    path: "/devices/overview",
    icon: Watch,
  },
  {
    title: "Mediciones",
    path: "/devices/measurements",
    icon: Activity,
  },
  {
    title: "Sincronización",
    path: "/devices/sync",
    icon: RefreshCw,
  },
]

export const adminNavigation = [
  {
    title: "Overview",
    path: "/admin/overview",
    icon: LayoutDashboard,
  },
  {
    title: "Usuarios",
    path: "/admin/users",
    icon: Users,
  },
  {
    title: "Dispositivos",
    path: "/admin/devices",
    icon: Watch,
  },
  {
    title: "Calidad de datos",
    path: "/admin/quality",
    icon: Database,
  },
  {
    title: "Data Pipeline",
    path: "/admin/pipeline",
    icon: Workflow,
  },
  {
    title: "Arquitectura y linaje",
    path: "/admin/architecture",
    icon: Network,
  },
  {
    title: "Rendimiento",
    path: "/admin/performance",
    icon: Gauge,
  },
]