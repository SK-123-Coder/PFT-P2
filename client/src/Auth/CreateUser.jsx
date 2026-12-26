
import { useState, useEffect } from "react"
import { Link, useNavigate } from "react-router-dom"

function CreateUser() {
  const navigate = useNavigate()

  const [formData, setFormData] = useState({
    name: "",
    email: "",
    password: "",
  })

  const [message, setMessage] = useState("")
  const [messageType, setMessageType] = useState("")
  const [loading, setLoading] = useState(false)
  const [countdown, setCountdown] = useState(5)

  // Redirect countdown after successful registration or email already exist
  useEffect(() => {
    if (!["success", "registered"].includes(messageType)) return

    if (countdown === 0) {
      navigate("/login")
      return
    }

    const timer = setTimeout(() => {
      setCountdown((prev) => prev - 1)
    }, 1000)

    return () => clearTimeout(timer)
  }, [messageType, countdown, navigate])

  const handleChange = (e) => {
    const { name, value } = e.target

    setFormData((prev) => ({
      ...prev,
      [name]: value,
    }))
  }

  const handleSubmit = async (e) => {
    e.preventDefault()

    setMessage("")
    setMessageType("")
    setLoading(true)

    try {
      const response = await fetch(
        `${import.meta.env.VITE_BACKEND_URL}/api/auth/register`,
        {
          method: "POST",
          headers: {
            "Content-Type": "application/json",
          },
          body: JSON.stringify(formData),
          credentials: "include",
        }
      )

      const data = await response.json()

      if (!response.ok) {
        if (response.status === 400) {
          throw new Error(data.message || "Please check your input.")
        }

        if (response.status === 409) {
          setMessage("This email is already registered. Please login instead.")
          setMessageType("registered")
          setCountdown(5)
          return
        }

        if (response.status >= 500) {
          throw new Error("Server error. Please try again later.")
        }

        throw new Error(data.message || "Registration failed.")
      }

      setMessage("Registration successful! Your account has been created.")
      setMessageType("success")
      setCountdown(5)

      setFormData({
        name: "",
        email: "",
        password: "",
      })

    } catch (error) {
      if (error instanceof TypeError) {
        setMessage("Unable to connect to the server. Please check your connection.")
      } else {
        setMessage(error.message || "Something went wrong.")
      }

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
            Registration
          </h1>

          <p className="mt-2 text-sm text-slate-400">
            Create your account to get started.
          </p>
        </div>

        {/* Message */}
        {message && (
          <div
            role="alert"
            className={`mb-6 rounded-lg border p-4 text-sm ${
              messageType === "success"
                ? "border-green-500/30 bg-green-500/10 text-green-400"
                : messageType === "registered"
                ? "border-yellow-500/30 bg-yellow-500/10 text-yellow-400"
                : "border-red-500/30 bg-red-500/10 text-red-400"
            }`}
          >
            <p>{message}</p>

            {["success", "registered"].includes(messageType) && (
              <p className="mt-2 font-medium">
                Redirecting to login in {countdown} seconds...
              </p>
            )}
          </div>
        )}

        {/* Name */}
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
            disabled={loading || messageType === "success"}
            className="w-full rounded-lg border border-slate-700 bg-slate-800 px-4 py-3 text-white outline-none transition placeholder:text-slate-500 focus:border-sky-500 focus:ring-2 focus:ring-sky-500/20 disabled:opacity-50"
          />
        </div>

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
            disabled={loading || messageType === "success"}
            className="w-full rounded-lg border border-slate-700 bg-slate-800 px-4 py-3 text-white outline-none transition placeholder:text-slate-500 focus:border-sky-500 focus:ring-2 focus:ring-sky-500/20 disabled:opacity-50"
          />
        </div>

        {/* Password */}
        <div className="mb-7">
          <label className="mb-2 block text-sm font-medium text-slate-300">
            Password
          </label>

          <input
            type="password"
            name="password"
            placeholder="Create a password"
            value={formData.password}
            onChange={handleChange}
            minLength={6}
            required
            disabled={loading || messageType === "success"}
            className="w-full rounded-lg border border-slate-700 bg-slate-800 px-4 py-3 text-white outline-none transition placeholder:text-slate-500 focus:border-sky-500 focus:ring-2 focus:ring-sky-500/20 disabled:opacity-50"
          />
        </div>

        {/* Submit */}
        <button
          type="submit"
          disabled={
            loading ||
            ["success", "registered"].includes(messageType)
          }
          className="w-full rounded-lg bg-sky-600 py-3 font-semibold text-white transition hover:bg-sky-500 active:scale-[0.98] disabled:cursor-not-allowed disabled:opacity-50"
        >
          {loading ? "Registering..." : "Register"}
        </button>

        {/* Login Link */}
        <p className="mt-6 text-center text-sm text-slate-400">
          Already have an account?{" "}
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

export default CreateUser
