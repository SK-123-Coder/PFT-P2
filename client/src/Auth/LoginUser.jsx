
import { useState, useEffect } from "react"
import { Link, useNavigate } from "react-router-dom"
import { useAuth } from "../Context/AuthContext"

function LoginUser() {
  const navigate = useNavigate()
  const { setUser, setAuthStatus } = useAuth()

  const [formData, setFormData] = useState({
    email: "",
    password: ""
  })

  const [message, setMessage] = useState("")
  const [messageType, setMessageType] = useState("")
  const [loading, setLoading] = useState(false)

  const [redirecting, setRedirecting] = useState(false)
  const [countdown, setCountdown] = useState(5)

  // Countdown and redirect
  useEffect(() => {
    if (!redirecting) return

    const timer = setInterval(() => {
      setCountdown((prev) => {
        if (prev <= 1) {
          clearInterval(timer)
          navigate("/dashboard", { replace: true })
          return 0
        }

        return prev - 1
      })
    }, 1000)

    return () => clearInterval(timer)
  }, [redirecting, navigate])

  // Handle input changes
  const handleChange = (e) => {
    const { name, value } = e.target

    setFormData((prev) => ({
      ...prev,
      [name]: value
    }))
  }

  // Handle login
  const handleSubmit = async (e) => {
    e.preventDefault()

    if (loading || redirecting) return

    setMessage("")
    setMessageType("")
    setLoading(true)

    try {
      const response = await fetch(
        `${import.meta.env.VITE_BACKEND_URL}/api/auth/login`,
        {
          method: "POST",
          headers: {
            "Content-Type": "application/json"
          },
          body: JSON.stringify({
            email: formData.email.trim(),
            password: formData.password
          }),
          credentials: "include"
        }
      )

      const data = await response.json().catch(() => ({}))

      if (!response.ok) {
        if (response.status === 400) {
          throw new Error(data.message || "Please enter valid details.")
        }

        if (response.status === 401) {
          throw new Error("Incorrect email or password.")
        }

        if (response.status >= 500) {
          throw new Error("Server error. Please try again later.")
        }

        throw new Error(data.message || "Login failed.")
      }

      // Update authentication context
      setUser(data.user)
      setAuthStatus("VERIFIED")

      // Show success message
      setMessage("Login successful!")
      setMessageType("success")

      // Clear input fields
      setFormData({
        email: "",
        password: ""
      })

      // Start countdown
      setCountdown(5)
      setRedirecting(true)

    } catch (error) {
      console.error("Login error:", error)

      setMessage(
        error instanceof TypeError
          ? "Unable to connect to the server. Please check your connection."
          : error.message || "Something went wrong."
      )

      setMessageType("error")

    } finally {
      setLoading(false)
    }
  }

  return (
    <div className="flex min-h-screen items-center justify-center bg-slate-950 px-4 py-10">

      <form
        onSubmit={handleSubmit}
        className="w-full max-w-md rounded-2xl border border-slate-700 bg-slate-900 p-8 shadow-2xl"
      >

        {/* Heading */}
        <div className="mb-8 text-center">
          <h1 className="text-3xl font-bold text-white">
            Welcome Back
          </h1>

          <p className="mt-2 text-sm text-slate-400">
            Login to access your account.
          </p>
        </div>

        {/* Message */}
        {message && (
          <div
            role="alert"
            aria-live="polite"
            className={`mb-6 rounded-lg border p-4 text-sm ${
              messageType === "success"
                ? "border-green-500/30 bg-green-500/10 text-green-400"
                : "border-red-500/30 bg-red-500/10 text-red-400"
            }`}
          >
            <p>{message}</p>

            {redirecting && (
              <div className="mt-3">
                <p className="font-semibold">
                  Redirecting to dashboard in {countdown} seconds...
                </p>

                <div className="mt-3 h-2 w-full overflow-hidden rounded-full bg-slate-700">
                  <div
                    className="h-full rounded-full bg-green-400 transition-all duration-1000"
                    style={{ width: `${(countdown / 5) * 100}%` }}
                  />
                </div>
              </div>
            )}
          </div>
        )}

        {/* Email */}
        <div className="mb-5">
          <label className="mb-2 block text-sm font-medium text-slate-300">
            Email Address
          </label>

          <input
            type="email"
            name="email"
            placeholder="Enter your email"
            value={formData.email}
            onChange={handleChange}
            required
            disabled={loading || redirecting}
            className="w-full rounded-lg border border-slate-700 bg-slate-800 px-4 py-3 text-white outline-none transition placeholder:text-slate-500 focus:border-sky-500 focus:ring-2 focus:ring-sky-500/20 disabled:opacity-50"
          />
        </div>

        {/* Password */}
        <div className="mb-3">
          <label className="mb-2 block text-sm font-medium text-slate-300">
            Password
          </label>

          <input
            type="password"
            name="password"
            placeholder="Enter your password"
            value={formData.password}
            onChange={handleChange}
            required
            disabled={loading || redirecting}
            className="w-full rounded-lg border border-slate-700 bg-slate-800 px-4 py-3 text-white outline-none transition placeholder:text-slate-500 focus:border-sky-500 focus:ring-2 focus:ring-sky-500/20 disabled:opacity-50"
          />
        </div>

        {/* Forgot Password */}
        <div className="mb-7 text-right">
          <Link
            to="/forgetpassword"
            onClick={(e) => loading && e.preventDefault()}
            className={`text-sm text-sky-400 transition ${
              loading
                ? "pointer-events-none opacity-50"
                : "hover:text-sky-300"
            }`}
          >
            Forgot Password?
          </Link>
        </div>

        {/* Submit */}
        <button
          type="submit"
          disabled={loading || redirecting}
          className="w-full rounded-lg bg-sky-600 py-3 font-semibold text-white transition hover:bg-sky-500 active:scale-[0.98] disabled:cursor-not-allowed disabled:opacity-50"
        >
          {loading
            ? "Logging in..."
            : redirecting
              ? "Login Successful"
              : "Login"}
        </button>

        {/* Registration Link */}
        <p className="mt-6 text-center text-sm text-slate-400">
          Don't have an account?{" "}
          <Link
            to="/createuser"
            onClick={(e) => loading && e.preventDefault()}
            className={`font-medium text-sky-400 ${
              loading
                ? "pointer-events-none opacity-50"
                : "hover:text-sky-300"
            }`}
          >
            Register here
          </Link>
        </p>

      </form>
    </div>
  )
}

export default LoginUser
