"use client"

import { useAuthStore } from "@/store/auth-store"
import { useRouter } from "next/navigation"

export const useAuth = () => {
  const { user, token, isAuthenticated, login, register, logout, setUser } = useAuthStore()
  const router = useRouter()

  const requireAuth = () => {
    if (!isAuthenticated) {
      router.push("/login")
      return false
    }
    return true
  }

  const redirectIfAuthenticated = () => {
    if (isAuthenticated) {
      router.push("/")
      return true
    }
    return false
  }

  return {
    user,
    token,
    isAuthenticated,
    login,
    register,
    logout,
    setUser,
    requireAuth,
    redirectIfAuthenticated,
  }
}
