import { useState } from "react"

import {
  HashRouter,
  Routes,
  Route,
  Navigate,
} from "react-router-dom"

import LoginPage from "@/pages/auth/LoginPage"
import OverviewPage from "@/pages/user/OverviewPage"
import DashboardLayout from "@/layouts/DashboardLayout"

import {
  userNavigation,
  deviceNavigation,
  adminNavigation,
} from "@/config/navigation"

type Role = "user" | "admin"

function PlaceholderPage({ title }: { title: string }) {
  return (
    <div className="space-y-2">

      <h1 className="text-3xl font-bold tracking-tight">
        {title}
      </h1>

      <p className="text-muted-foreground">
        Módulo pendiente de implementación.
      </p>

      <div className="mt-6 flex h-64 items-center justify-center rounded-xl border border-dashed bg-white text-sm text-muted-foreground">
        Próximamente
      </div>

    </div>
  )
}

export default function App() {

  const [role, setRole] = useState<Role | null>(() => {
    const storedRole = localStorage.getItem("fai-role")

    return storedRole === "user" || storedRole === "admin"
      ? storedRole
      : null
  })

  function handleLogin(selectedRole: Role) {
    localStorage.setItem("fai-role", selectedRole)
    setRole(selectedRole)
  }

  function handleLogout() {
    localStorage.removeItem("fai-role")
    setRole(null)
  }

  const homePath =
    role === "admin"
      ? "/admin/overview"
      : "/user/overview"

  return (
    <HashRouter>

      <Routes>

        <Route
          path="/login"
          element={
            role
              ? <Navigate to={homePath} replace />
              : <LoginPage onLogin={handleLogin} />
          }
        />

        <Route
          element={
            role
              ? (
                <DashboardLayout
                  role={role}
                  onLogout={handleLogout}
                />
              )
              : <Navigate to="/login" replace />
          }
        >

          {role === "user" && (
            <>

              <Route
                path="/user/overview"
                element={<OverviewPage />}
              />

              {[
                ...userNavigation.filter(
                  (item) => item.path !== "/user/overview"
                ),
                ...deviceNavigation,
              ].map((item) => (
                <Route
                  key={item.path}
                  path={item.path}
                  element={<PlaceholderPage title={item.title} />}
                />
              ))}

            </>
          )}

          {role === "admin" &&
            adminNavigation.map((item) => (
              <Route
                key={item.path}
                path={item.path}
                element={<PlaceholderPage title={item.title} />}
              />
            ))
          }

        </Route>

        <Route
          path="*"
          element={
            <Navigate
              to={role ? homePath : "/login"}
              replace
            />
          }
        />

      </Routes>

    </HashRouter>
  )
}