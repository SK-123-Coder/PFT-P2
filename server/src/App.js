import dns from "node:dns"

dns.setServers([
  "8.8.8.8",
  "8.8.4.4"
])

import express from "express"
import dotenv from "dotenv"
import cors from "cors"
import cookieParser from "cookie-parser"

import connectDB from "./config/db.js"

import authRoutes from "./routes/authRoutes.js"
import transactionRoutes from "./routes/transactionRoutes.js"

dotenv.config()
const app = express()
app.use(express.json())
app.use(cookieParser())

app.use(cors({
  origin: process.env.FRONTEND_URL,
  credentials: true
}))

// =========================================================================================================

app.get('/', (req, res) => {
    res.send('Hello from PFT backend...')
})

// Routes
app.use("/api/auth", authRoutes)

app.use("/api/transactions", transactionRoutes)

// =========================================================================================================

// Start server after database connection
const startServer = async () => {
  try {
    await connectDB()

    const PORT = process.env.PORT || 5000

    app.listen(PORT, () => {
      console.log(`Server running at: ${process.env.BACKEND_URL}`)
    })

  } catch (error) {
    console.error("Server startup failed:", error)
    process.exit(1)
  }
}

startServer()