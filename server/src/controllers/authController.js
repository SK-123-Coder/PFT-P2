
import jwt from "jsonwebtoken"
import User from "../models/User.js"
import bcrypt from "bcryptjs"

// =====================================================================================================================

export const verifyUser = async (req, res) => {
  try {
    const token = req.cookies?.token

    if (!token) {
      return res.status(200).json({
        status: "NO_TOKEN"
      })
    }

    const decoded = jwt.verify(token, process.env.JWT_SECRET)

    const user = await User.findById(decoded.userId).select("-password")

    if (!user) {
      return res.status(200).json({
        status: "EXPIRED"
      })
    }

    return res.status(200).json({
      status: "VERIFIED",
      user
    })

  } catch (error) {
    console.log("JWT Error:", error.message)

    return res.status(200).json({
      status: "EXPIRED"
    })
  }
}

// =====================================================================================================================

export const registerUser = async (req, res) => {
  try {
    const { name, email, password } = req.body

    // Validate input
    if (!name || !email || !password) {
      return res.status(400).json({
        success: false,
        message: "All fields are required"
      })
    }

    if (password.length < 6) {
      return res.status(400).json({
        success: false,
        message: "Password must be at least 6 characters"
      })
    }

    // Normalize email
    const normalizedEmail = email.trim().toLowerCase()

    // Check whether user already exists
    const existingUser = await User.findOne({
      email: normalizedEmail
    })

    if (existingUser) {
      return res.status(409).json({
        success: false,
        message: "Email is already registered"
      })
    }

    // Hash password
    const hashedPassword = await bcrypt.hash(password, 12)

    // Create user
    const newUser = await User.create({
      name: name.trim(),
      email: normalizedEmail,
      password: hashedPassword
    })

    return res.status(201).json({
      success: true,
      message: "Account created successfully",
      user: {
        id: newUser._id,
        name: newUser.name,
        email: newUser.email
      }
    })

  } catch (error) {
    // Handle duplicate email race condition
    if (error.code === 11000) {
      return res.status(409).json({
        success: false,
        message: "Email is already registered"
      })
    }

    console.error("Registration error:", error)

    return res.status(500).json({
      success: false,
      message: "Internal server error"
    })
  }
}

// =====================================================================================================================

export const loginUser = async (req, res) => {
  try {
    const { email, password } = req.body

    // Validate input
    if (!email || !password) {
      return res.status(400).json({
        success: false,
        message: "Email and password are required."
      })
    }

    // Normalize email
    const normalizedEmail = email.trim().toLowerCase()

    // Find user
    const user = await User.findOne({
      email: normalizedEmail
    })

    if (!user) {
      return res.status(401).json({
        success: false,
        message: "Invalid email or password."
      })
    }

    // Compare password
    const isPasswordValid = await bcrypt.compare(
      password,
      user.password
    )

    if (!isPasswordValid) {
      return res.status(401).json({
        success: false,
        message: "Invalid email or password."
      })
    }

    // Generate JWT (expires in 1 day)
    const token = jwt.sign(
      { userId: user._id },
      process.env.JWT_SECRET,
      { expiresIn: "1d" }
    )

    // Store JWT in HTTP-only cookie (1 day)
    res.cookie("token", token, {
      httpOnly: true,
      secure: process.env.NODE_ENV === "production",
      sameSite: "lax",
      maxAge: 24 * 60 * 60 * 1000
    })

    return res.status(200).json({
      success: true,
      message: "Login successful.",
      user: {
        _id: user._id,
        name: user.name,
        email: user.email,
        role: user.role
      }
    })

  } catch (error) {
    console.error("Login error:", error)

    return res.status(500).json({
      success: false,
      message: "Internal server error."
    })
  }
}

// =====================================================================================================================

// Step 1: Verify whether the user exists
export const verifyUserForReset = async (req, res) => {
  try {
    const { name, email } = req.body

    if (!name?.trim() || !email?.trim()) {
      return res.status(400).json({
        success: false,
        message: "Name and email are required."
      })
    }

    const user = await User.findOne({
      email: email.trim().toLowerCase()
    })

    if (!user || user.name.trim().toLowerCase() !== name.trim().toLowerCase()) {
      return res.status(404).json({
        success: false,
        message: "User not exist."
      })
    }

    return res.status(200).json({
      success: true,
      message: "User verified successfully."
    })
  } catch (error) {
    console.error("Verify user error:", error)
    return res.status(500).json({
      success: false,
      message: "Internal server error."
    })
  }
}

// Step 2: Update password
export const resetPassword = async (req, res) => {
  try {
    const { name, email, password, confirmPassword } = req.body

    if (!name?.trim() || !email?.trim() || !password || !confirmPassword) {
      return res.status(400).json({
        success: false,
        message: "All fields are required."
      })
    }

    if (password.length < 6) {
      return res.status(400).json({
        success: false,
        message: "Password must be at least 6 characters."
      })
    }

    if (password !== confirmPassword) {
      return res.status(400).json({
        success: false,
        message: "Passwords do not match."
      })
    }

    const user = await User.findOne({
      email: email.trim().toLowerCase()
    })

    if (!user || user.name.trim().toLowerCase() !== name.trim().toLowerCase()) {
      return res.status(404).json({
        success: false,
        message: "User not exist."
      })
    }

    user.password = await bcrypt.hash(password, 10)
    await user.save()

    return res.status(200).json({
      success: true,
      message: "Password changed successfully."
    })
  } catch (error) {
    console.error("Reset password error:", error)
    return res.status(500).json({
      success: false,
      message: "Internal server error."
    })
  }
}

// =====================================================================================================================

export const logoutUser = (req, res) => {
  res.clearCookie("token", {
    httpOnly: true,
    secure: process.env.NODE_ENV === "production",
    sameSite: "lax",
    path: "/"
  })

  return res.status(200).json({
    success: true,
    message: "Logged out successfully."
  })
}

// =====================================================================================================================