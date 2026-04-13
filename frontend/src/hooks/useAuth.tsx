import { createContext, useContext, useState, useCallback, type ReactNode } from 'react'
import * as authApi from '../api/auth'
import type { User } from '../lib/types'

interface AuthContextType {
  user: User | null
  token: string | null
  login: (email: string, password: string) => Promise<void>
  register: (name: string, email: string, password: string) => Promise<void>
  logout: () => void
  isAuthenticated: boolean
}

const AuthContext = createContext<AuthContextType | null>(null)

function loadStoredAuth(): { user: User | null; token: string | null } {
  const token = localStorage.getItem('taskflow_token')
  const userStr = localStorage.getItem('taskflow_user')
  if (token && userStr) {
    try {
      return { user: JSON.parse(userStr), token }
    } catch {
      return { user: null, token: null }
    }
  }
  return { user: null, token: null }
}

export function AuthProvider({ children }: { children: ReactNode }) {
  const [auth, setAuth] = useState(loadStoredAuth)

  const login = useCallback(async (email: string, password: string) => {
    const resp = await authApi.login(email, password)
    localStorage.setItem('taskflow_token', resp.token)
    localStorage.setItem('taskflow_user', JSON.stringify(resp.user))
    setAuth({ user: resp.user, token: resp.token })
  }, [])

  const register = useCallback(async (name: string, email: string, password: string) => {
    const resp = await authApi.register(name, email, password)
    localStorage.setItem('taskflow_token', resp.token)
    localStorage.setItem('taskflow_user', JSON.stringify(resp.user))
    setAuth({ user: resp.user, token: resp.token })
  }, [])

  const logout = useCallback(() => {
    localStorage.removeItem('taskflow_token')
    localStorage.removeItem('taskflow_user')
    setAuth({ user: null, token: null })
  }, [])

  return (
    <AuthContext.Provider value={{
      user: auth.user,
      token: auth.token,
      login,
      register,
      logout,
      isAuthenticated: !!auth.token,
    }}>
      {children}
    </AuthContext.Provider>
  )
}

export function useAuth() {
  const ctx = useContext(AuthContext)
  if (!ctx) throw new Error('useAuth must be used within AuthProvider')
  return ctx
}
