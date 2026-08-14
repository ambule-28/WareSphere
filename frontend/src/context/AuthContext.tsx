import React, { createContext, useContext, useEffect, useState, useRef } from 'react'
import api from '../api'

export interface UserProfile {
  id: number
  email: string
  full_name: string | null
  phone?: string | null
  company?: string | null
  role_id: number
  role?: { id: number; name: string }
  warehouse_id?: number | null
}

interface AuthContextType {
  user: UserProfile | null
  token: string | null
  loading: boolean
  login: (token: string) => Promise<UserProfile | null>
  logout: () => void
  switchAccount: () => void
  roleName: string
  isAdmin: boolean
  isManager: boolean
  isStaff: boolean
  fetchCurrentUser: (authToken?: string) => Promise<UserProfile | null>
}

const AuthContext = createContext<AuthContextType | undefined>(undefined)

export const AuthProvider: React.FC<{ children: React.ReactNode }> = ({ children }) => {
  const [token, setToken] = useState<string | null>(() => localStorage.getItem('token'))
  const [user, setUser] = useState<UserProfile | null>(null)
  const [loading, setLoading] = useState<boolean>(true)

  const inFlightPromiseRef = useRef<Promise<UserProfile | null> | null>(null)

  const fetchCurrentUser = async (authToken?: string): Promise<UserProfile | null> => {
    const t = authToken || token || localStorage.getItem('token')
    if (!t) {
      setUser(null)
      setLoading(false)
      return null
    }

    if (inFlightPromiseRef.current) {
      return inFlightPromiseRef.current
    }

    const promise = (async () => {
      try {
        const res = await api.get('/users/me', {
          headers: { Authorization: `Bearer ${t}` }
        })
        const fetchedUser: UserProfile = res.data
        setUser(fetchedUser)
        return fetchedUser
      } catch {
        setUser(null)
        localStorage.removeItem('token')
        setToken(null)
        return null
      } finally {
        setLoading(false)
        inFlightPromiseRef.current = null
      }
    })()

    inFlightPromiseRef.current = promise
    return promise
  }

  useEffect(() => {
    if (token && !user) {
      fetchCurrentUser(token)
    } else {
      setLoading(false)
    }

    const handleUnauthorized = () => {
      setToken(null)
      setUser(null)
      setLoading(false)
    }

    window.addEventListener('auth:unauthorized', handleUnauthorized)
    return () => window.removeEventListener('auth:unauthorized', handleUnauthorized)
  }, [token])

  const login = async (newToken: string): Promise<UserProfile | null> => {
    localStorage.setItem('token', newToken)
    setToken(newToken)
    // Atomically fetch user and set in memory
    const loadedUser = await fetchCurrentUser(newToken)
    return loadedUser
  }

  const logout = () => {
    localStorage.removeItem('token')
    setToken(null)
    setUser(null)
    setLoading(false)
  }

  const switchAccount = () => {
    localStorage.removeItem('token')
    setToken(null)
    setUser(null)
    setLoading(false)
    window.location.href = '/login'
  }

  const roleName = user?.role?.name || (user?.role_id === 1 ? 'super_admin' : user?.role_id === 2 ? 'admin' : user?.role_id === 3 ? 'manager' : 'staff')
  const isAdmin = roleName === 'super_admin' || roleName === 'admin'
  const isManager = isAdmin || roleName === 'manager'
  const isStaff = true

  return (
    <AuthContext.Provider
      value={{
        user,
        token,
        loading,
        login,
        logout,
        switchAccount,
        roleName,
        isAdmin,
        isManager,
        isStaff,
        fetchCurrentUser
      }}
    >
      {children}
    </AuthContext.Provider>
  )
}

export const useAuth = () => {
  const context = useContext(AuthContext)
  if (!context) throw new Error('useAuth must be used within AuthProvider')
  return context
}
