import { create } from "zustand"
import { persist } from "zustand/middleware"

interface User {
  id: number
  name: string
  email: string
  username: string
}

interface AuthState {
  user: User | null
  token: string | null
  isAuthenticated: boolean
  login: (email: string, password: string) => Promise<boolean>
  register: (userData: Omit<User, "id"> & { password: string }) => Promise<boolean>
  logout: () => void
  setUser: (user: User) => void
}

export const useAuthStore = create<AuthState>()(
  persist(
    (set, get) => ({
      user: null,
      token: null,
      isAuthenticated: false,

      login: async (email: string, password: string) => {
        try {
          // Mock login - in real app, this would be an API call
          if (email === "demo@example.com" && password === "password") {
            const user = {
              id: 1,
              name: "Demo User",
              email: "demo@example.com",
              username: "demouser",
            }
            const token = "mock-jwt-token-" + Date.now()

            set({
              user,
              token,
              isAuthenticated: true,
            })
            return true
          }

          // Check if user exists in localStorage (for registered users)
          const users = JSON.parse(localStorage.getItem("registered-users") || "[]")
          const foundUser = users.find((u: any) => u.email === email && u.password === password)

          if (foundUser) {
            const { password: _, ...userWithoutPassword } = foundUser
            const token = "mock-jwt-token-" + Date.now()

            set({
              user: userWithoutPassword,
              token,
              isAuthenticated: true,
            })
            return true
          }

          return false
        } catch (error) {
          console.error("Login error:", error)
          return false
        }
      },

      register: async (userData) => {
        try {
          // Mock registration
          const users = JSON.parse(localStorage.getItem("registered-users") || "[]")

          // Check if user already exists
          if (users.some((u: any) => u.email === userData.email)) {
            return false
          }

          const newUser = {
            ...userData,
            id: Date.now(),
          }

          users.push(newUser)
          localStorage.setItem("registered-users", JSON.stringify(users))

          return true
        } catch (error) {
          console.error("Registration error:", error)
          return false
        }
      },

      logout: () => {
        set({
          user: null,
          token: null,
          isAuthenticated: false,
        })
      },

      setUser: (user: User) => {
        set({ user })
      },
    }),
    {
      name: "auth-storage",
    },
  ),
)
