
import { createContext, useContext, useEffect, useState } from "react"

const AuthContext = createContext(null)

export function AuthProvider({ children }) {
    const [user, setUser] = useState(null)
    const [loading, setLoading] = useState(true)
    const [authStatus, setAuthStatus] = useState(null)

    useEffect(() => {
        const checkAuth = async () => {
            try {
                const response = await fetch(
                    `${import.meta.env.VITE_BACKEND_URL}/api/auth/verify`,
                    {
                        method: "GET",
                        credentials: "include"
                    }
                )

                if (!response.ok) {
                    throw new Error("Authentication verification failed")
                }

                const data = await response.json()

                setAuthStatus(data.status)

                if (data.status === "VERIFIED") {
                    setUser(data.user)
                } else {
                    setUser(null)
                }

            } catch (error) {
                console.error("Authentication error:", error)
                setAuthStatus("ERROR")
                setUser(null)
            } finally {
                setLoading(false)
            }
        }

        checkAuth()
    }, [])

    return (
        <AuthContext.Provider
            value={{
                user,
                setUser,
                loading,
                authStatus,
                setAuthStatus
            }}
        >
            {children}
        </AuthContext.Provider>
    )
}
export function useAuth() {
  return useContext(AuthContext)
}
