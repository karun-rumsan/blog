"use client"

import type React from "react"

import { useAuth } from "@/hooks/use-auth"
import { useEffect } from "react"

export function AuthProvider({ children }: { children: React.ReactNode }) {
  const { isAuthenticated } = useAuth()

  useEffect(() => {
    // Any auth initialization logic can go here
  }, [isAuthenticated])

  return <>{children}</>
}
