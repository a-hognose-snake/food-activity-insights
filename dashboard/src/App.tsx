import { useState } from "react"

import {
  HashRouter,
  Routes,
  Route,
  Navigate,
} from "react-router-dom"

import LoginPage from "@/pages/auth/LoginPage"
import UserOverviewPage from "@/pages/user/OverviewPage"
import AdminOverviewPage from "@/pages/admin/OverviewPage"
import DashboardLayout from "@/layouts/DashboardLayout"

type Role = "user" | "admin"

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
            <Route
              path="/user/overview"
              element={<UserOverviewPage />}
            />
          )}

          {role === "admin" && (
            <Route
              path="/admin/overview"
              element={<AdminOverviewPage />}
            />
          )}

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