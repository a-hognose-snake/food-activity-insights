import { Activity, LogOut, Menu, X } from "lucide-react"
import { useState } from "react"
import { NavLink, Outlet } from "react-router-dom"

import { Button } from "@/components/ui/button"

import {
  userNavigation,
  deviceNavigation,
  adminNavigation,
} from "@/config/navigation"

interface DashboardLayoutProps {
  role: "user" | "admin"
  onLogout: () => void
}

type NavigationItem = (typeof userNavigation)[number]

function NavigationGroup({
  title,
  items,
  onNavigate,
}: {
  title: string
  items: NavigationItem[]
  onNavigate: () => void
}) {
  return (
    <div className="space-y-1">

      <p className="px-3 pb-2 text-xs font-semibold uppercase tracking-wider text-slate-400">
        {title}
      </p>

      {items.map((item) => (
        <NavLink
          key={item.path}
          to={item.path}
          onClick={onNavigate}
          className={({ isActive }) =>
            `flex items-center gap-3 rounded-lg px-3 py-2.5 text-sm transition-colors ${
              isActive
                ? "bg-slate-800 font-medium text-white"
                : "text-slate-300 hover:bg-slate-800 hover:text-white"
            }`
          }
        >
          <item.icon size={17} />
          {item.title}
        </NavLink>
      ))}

    </div>
  )
}

export default function DashboardLayout({
  role,
  onLogout,
}: DashboardLayoutProps) {

  const [mobileOpen, setMobileOpen] = useState(false)

  return (
    <div className="flex min-h-screen bg-slate-50">

      {mobileOpen && (
        <div
          className="fixed inset-0 z-30 bg-black/40 lg:hidden"
          onClick={() => setMobileOpen(false)}
        />
      )}

      <aside
        className={`fixed inset-y-0 left-0 z-40 flex w-64 flex-col bg-slate-900 text-white transition-transform lg:sticky lg:top-0 lg:h-screen lg:translate-x-0 ${
          mobileOpen ? "translate-x-0" : "-translate-x-full"
        }`}
      >

        <div className="flex h-20 items-center gap-3 border-b border-slate-800 px-5">

          <Activity className="shrink-0 text-emerald-400" size={26} />

          <div>
            <div className="text-sm font-semibold">
              Food & Activity
            </div>
            <div className="text-xs tracking-widest text-slate-400">
              INSIGHTS
            </div>
          </div>

          <button
            className="ml-auto lg:hidden"
            onClick={() => setMobileOpen(false)}
            aria-label="Cerrar menú"
          >
            <X size={20} />
          </button>

        </div>

        <nav className="flex-1 space-y-8 overflow-y-auto p-4">

          {role === "user" && (
            <>
              <NavigationGroup
                title="Mi portal"
                items={userNavigation}
                onNavigate={() => setMobileOpen(false)}
              />

              <NavigationGroup
                title="Dispositivos"
                items={deviceNavigation}
                onNavigate={() => setMobileOpen(false)}
              />
            </>
          )}

          {role === "admin" && (
            <NavigationGroup
              title="Administración"
              items={adminNavigation}
              onNavigate={() => setMobileOpen(false)}
            />
          )}

        </nav>

        <div className="border-t border-slate-800 p-4">

          <div className="mb-3 px-3">
            <p className="text-sm font-medium">
              {role === "admin" ? "Administrador" : "Usuario demo"}
            </p>

            <p className="text-xs text-slate-400">
              Modo demostración
            </p>
          </div>

          <Button
            variant="ghost"
            className="w-full justify-start gap-3 text-slate-300 hover:bg-slate-800 hover:text-white"
            onClick={onLogout}
          >
            <LogOut size={17} />
            Cerrar sesión
          </Button>

        </div>

      </aside>

      <div className="min-w-0 flex-1">

        <header className="sticky top-0 z-20 flex h-16 items-center justify-between border-b bg-white px-6">

          <div className="flex items-center gap-3">

            <Button
              variant="ghost"
              size="icon"
              className="lg:hidden"
              onClick={() => setMobileOpen(true)}
              aria-label="Abrir menú"
            >
              <Menu size={20} />
            </Button>

            <span className="text-sm font-medium text-slate-600">
              {role === "admin"
                ? "Portal de administración"
                : "Mi espacio personal"}
            </span>

          </div>

          <span className="rounded-full bg-slate-100 px-3 py-1 text-xs text-slate-600">
            Demo
          </span>

        </header>

        <main className="p-4 md:p-8">
          <Outlet />
        </main>

      </div>

    </div>
  )
}