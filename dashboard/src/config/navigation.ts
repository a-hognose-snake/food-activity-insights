import { LayoutDashboard, ShieldCheck } from "lucide-react"

export const userNavigation = [
  {
    title: "Resumen personal",
    path: "/user/overview",
    icon: LayoutDashboard,
  },
]

export const adminNavigation = [
  {
    title: "Resumen global",
    path: "/admin/overview",
    icon: ShieldCheck,
  },
]