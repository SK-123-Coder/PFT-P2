import express from "express"
import {
  verifyUser,
  registerUser,
  loginUser,
  verifyUserForReset,
  resetPassword,
  logoutUser
} from "../controllers/authController.js"

const router = express.Router()

router.get("/verify", verifyUser)
router.post("/register", registerUser)
router.post("/login", loginUser)

// Forgot password routes
router.post("/verify-reset-user", verifyUserForReset)
router.post("/reset-password", resetPassword)
router.post("/logout", logoutUser)

export default router