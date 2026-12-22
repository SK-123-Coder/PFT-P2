
import { Navigate, Routes, Route } from "react-router-dom"

import { useAuth } from "./Context/AuthContext"

// Auth Pages
import CreateUser from "./Auth/CreateUser"
import LoginUser from "./Auth/LoginUser"
import ForgetPasswrd from "./Auth/ForgetPasswrd"

// Pages
import UserDashboard from "./Pages/UserDashboard"

function App() {
  const { loading, authStatus } = useAuth()

  // Simple loading screen
  if (loading) {
    return (
      <div className="fixed inset-0 z-50 flex min-h-screen flex-col items-center justify-center gap-5 bg-slate-950 text-white">
        <div className="h-12 w-12 animate-spin rounded-full border-4 border-slate-700 border-t-sky-400"></div>

        <h2 className="text-lg font-medium tracking-wide text-slate-300">
          Loading...
        </h2>
      </div>
    )
  }

  return (
    <Routes>
      {/* Public Routes */}
      <Route
        path="/createuser"
        element={
          authStatus === "VERIFIED"
            ? <Navigate to="/dashboard" replace />
            : <CreateUser />
        }
      />

      <Route
        path="/login"
        element={
          authStatus === "VERIFIED"
            ? <Navigate to="/dashboard" replace />
            : <LoginUser />
        }
      />

      <Route
        path="/forgetpassword"
        element={
          authStatus === "VERIFIED"
            ? <Navigate to="/dashboard" replace />
            : <ForgetPasswrd />
        }
      />

      {/* Protected Route */}
      <Route
        path="/dashboard"
        element={
          authStatus === "VERIFIED"
            ? <UserDashboard />
            : <Navigate to="/login" replace />
        }
      />

      {/* Default Route */}
      <Route
        path="*"
        element={<Navigate to="/createuser" replace />}
      />
    </Routes>
  )
}

export default App