
import { useState, useEffect } from "react"
import { Link, useNavigate } from "react-router-dom"

function ForgetPasswrd() {
  const navigate = useNavigate()

  const [step, setStep] = useState(1)
  const [loading, setLoading] = useState(false)
  const [redirecting, setRedirecting] = useState(false)
  const [countdown, setCountdown] = useState(5)

  const [formData, setFormData] = useState({
    name: "",
    email: "",
    password: "",
    confirmPassword: ""
  })

  const [message, setMessage] = useState("")
  const [messageType, setMessageType] = useState("")

  // Countdown timer and automatic redirect
  useEffect(() => {
    if (!redirecting) return

    if (countdown <= 0) {
      navigate("/login", { replace: true })
      return
    }

    const timer = setTimeout(() => {
      setCountdown((prev) => prev - 1)
    }, 1000)

    return () => clearTimeout(timer)
  }, [redirecting, countdown, navigate])

  // Handle input changes
  const handleChange = (e) => {
    const { name, value } = e.target

    setFormData((prev) => ({
      ...prev,
      [name]: value
    }))
  }

  // Handle form submission
  const handleSubmit = async (e) => {
    e.preventDefault()

    if (loading || redirecting) return

    setMessage("")
    setMessageType("")
    setLoading(true)

    try {
      const endpoint =
        step === 1
          ? "/api/auth/verify-reset-user"
          : "/api/auth/reset-password"

      const payload =
        step === 1
          ? {
              name: formData.name.trim(),
              email: formData.email.trim()
            }
          : {
              name: formData.name.trim(),
              email: formData.email.trim(),
              password: formData.password,
              confirmPassword: formData.confirmPassword
            }

      const response = await fetch(
        `${import.meta.env.VITE_BACKEND_URL}${endpoint}`,
        {
          method: "POST",
          headers: {
            "Content-Type": "application/json"
          },
          credentials: "include",
          body: JSON.stringify(payload)
        }
      )

      const data = await response.json().catch(() => ({}))

      if (!response.ok) {
        throw new Error(
          data.message || `Request failed (${response.status}).`
        )
      }

      // Step 1: User verification successful
      if (step === 1) {
        setStep(2)
        setMessage("User verified successfully. Set your new password.")
        setMessageType("success")
      }

      // Step 2: Password reset successful
      else {
        setMessage("Password changed successfully.")
        setMessageType("success")

        // Clear all form fields
        setFormData({
          name: "",
          email: "",
          password: "",
          confirmPassword: ""
        })

        // Start redirect countdown
        setCountdown(5)
        setRedirecting(true)
      }

    } catch (error) {
      console.error("Forgot password error:", error)

      setMessage(
        error instanceof TypeError
          ? "Unable to connect to the server. Please check your connection."
          : error.message
      )

      setMessageType("error")

    } finally {
      setLoading(false)
    }
  }

  const isDisabled = loading || redirecting

  return (
    <div className="flex min-h-screen items-center justify-center bg-slate-950 px-4 py-10">

      <form
        onSubmit={handleSubmit}
        className="w-full max-w-md rounded-2xl border border-slate-700 bg-slate-900 p-8 shadow-2xl"
      >

        {/* Heading */}
        <div className="mb-8 text-center">
          <h1 className="text-3xl font-bold text-white">
            Forgot Password
          </h1>

          <p className="mt-2 text-sm text-slate-400">
            {step === 1
              ? "Verify your account to continue."
              : "Create a new password for your account."}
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
            {message}

            {redirecting && (
              <p className="mt-2 font-semibold">
                Redirecting to login in {countdown} seconds...
              </p>
            )}
          </div>
        )}

        {/* Step 1: Name and Email */}
        {step === 1 && (
          <>
            <div className="mb-5">
              <label className="mb-2 block text-sm font-medium text-slate-300">
                Full Name
              </label>

              <input
                type="text"
                name="name"
                placeholder="Enter your name"
                value={formData.name}
                onChange={handleChange}
                required
                disabled={isDisabled}
                className="w-full rounded-lg border border-slate-700 bg-slate-800 px-4 py-3 text-white outline-none transition placeholder:text-slate-500 focus:border-sky-500 focus:ring-2 focus:ring-sky-500/20 disabled:opacity-50"
              />
            </div>

            <div className="mb-7">
              <label className="mb-2 block text-sm font-medium text-slate-300">
                Email Address
              </label>

              <input
                type="email"
                name="email"
                placeholder="Enter your registered email"
                value={formData.email}
                onChange={handleChange}
                required
                disabled={isDisabled}
                className="w-full rounded-lg border border-slate-700 bg-slate-800 px-4 py-3 text-white outline-none transition placeholder:text-slate-500 focus:border-sky-500 focus:ring-2 focus:ring-sky-500/20 disabled:opacity-50"
              />
            </div>
          </>
        )}

        {/* Step 2: New Password */}
        {step === 2 && (
          <>
            <div className="mb-5">
              <label className="mb-2 block text-sm font-medium text-slate-300">
                New Password
              </label>

              <input
                type="password"
                name="password"
                placeholder="Enter new password"
                value={formData.password}
                onChange={handleChange}
                minLength={6}
                required
                disabled={isDisabled}
                autoComplete="new-password"
                className="w-full rounded-lg border border-slate-700 bg-slate-800 px-4 py-3 text-white outline-none transition placeholder:text-slate-500 focus:border-sky-500 focus:ring-2 focus:ring-sky-500/20 disabled:opacity-50"
              />

              <p className="mt-2 text-xs text-slate-500">
                Password must be at least 6 characters.
              </p>
            </div>

            <div className="mb-7">
              <label className="mb-2 block text-sm font-medium text-slate-300">
                Confirm Password
              </label>

              <input
                type="password"
                name="confirmPassword"
                placeholder="Confirm new password"
                value={formData.confirmPassword}
                onChange={handleChange}
                minLength={6}
                required
                disabled={isDisabled}
                autoComplete="new-password"
                className="w-full rounded-lg border border-slate-700 bg-slate-800 px-4 py-3 text-white outline-none transition placeholder:text-slate-500 focus:border-sky-500 focus:ring-2 focus:ring-sky-500/20 disabled:opacity-50"
              />
            </div>
          </>
        )}

        {/* Submit Button */}
        <button
          type="submit"
          disabled={isDisabled}
          className="w-full rounded-lg bg-sky-600 py-3 font-semibold text-white transition hover:bg-sky-500 active:scale-[0.98] disabled:cursor-not-allowed disabled:opacity-50"
        >
          {loading
            ? "Please wait..."
            : redirecting
              ? "Password Updated"
              : step === 1
                ? "Verify Account"
                : "Change Password"}
        </button>

        {/* Login Link */}
        <p className="mt-6 text-center text-sm text-slate-400">
          Remember your password?{" "}
          <Link
            to="/login"
            onClick={(e) => loading && e.preventDefault()}
            className={`font-medium text-sky-400 transition ${
              loading
                ? "pointer-events-none opacity-50"
                : "hover:text-sky-300"
            }`}
          >
            Login here
          </Link>
        </p>

      </form>
    </div>
  )
}

export default ForgetPasswrd
