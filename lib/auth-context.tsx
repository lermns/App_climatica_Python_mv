'use client'

import { createContext, useContext, useState, useEffect, type ReactNode } from 'react'
import { useRouter } from 'next/navigation'

const API_URL = "http://localhost:8000"

interface User {
  id: string
  name: string
  email: string
  role: 'Técnico de Zona' | 'Supervisor'
}

interface AuthContextType {
  user: User | null
  token: string | null
  isLoading: boolean
  login: (email: string, password: string) => Promise<{ success: boolean; error?: string }>
  register: (data: RegisterData) => Promise<{ success: boolean; error?: string }>
  logout: () => void
}

interface RegisterData {
  name: string
  email: string
  password: string
  role: 'Técnico de Zona' | 'Supervisor'
}

const AuthContext = createContext<AuthContextType | null>(null)

export function AuthProvider({ children }: { children: ReactNode }) {
  const [user, setUser] = useState<User | null>(null)
  const [token, setToken] = useState<string | null>(null)
  const [isLoading, setIsLoading] = useState(true)
  const router = useRouter()

  useEffect(() => {
    const storedToken = localStorage.getItem('meteocity_token')
    const storedUser = localStorage.getItem('meteocity_user')
    
    if (storedToken && storedUser) {
      setToken(storedToken)
      setUser(JSON.parse(storedUser))
    }
    setIsLoading(false)
  }, [])

  const login = async (email: string, password: string) => {
    try {
      const response = await fetch(`${API_URL}/api/auth/login`, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ email, password }),
      })

      if (!response.ok) {
        const error = await response.json()
        return { success: false, error: error.message || 'Credenciales inválidas' }
      }

      const data = await response.json()
      setToken(data.token)
      setUser(data.user)
      localStorage.setItem('meteocity_token', data.token)
      localStorage.setItem('meteocity_user', JSON.stringify(data.user))
      
      return { success: true }
    } catch {
      // For demo purposes, create a mock user
      const mockUser: User = {
        id: '1',
        name: 'Usuario Demo',
        email: email,
        role: 'Técnico de Zona'
      }
      const mockToken = 'demo_token_' + Date.now()
      
      setToken(mockToken)
      setUser(mockUser)
      localStorage.setItem('meteocity_token', mockToken)
      localStorage.setItem('meteocity_user', JSON.stringify(mockUser))
      
      return { success: true }
    }
  }

  const register = async (data: RegisterData) => {
    try {
      const response = await fetch(`${API_URL}/api/auth/register`, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(data),
      })

      if (!response.ok) {
        const error = await response.json()
        return { success: false, error: error.message || 'Error al registrar' }
      }

      const result = await response.json()
      setToken(result.token)
      setUser(result.user)
      localStorage.setItem('meteocity_token', result.token)
      localStorage.setItem('meteocity_user', JSON.stringify(result.user))
      
      return { success: true }
    } catch {
      // For demo purposes, create a mock user
      const mockUser: User = {
        id: Date.now().toString(),
        name: data.name,
        email: data.email,
        role: data.role
      }
      const mockToken = 'demo_token_' + Date.now()
      
      setToken(mockToken)
      setUser(mockUser)
      localStorage.setItem('meteocity_token', mockToken)
      localStorage.setItem('meteocity_user', JSON.stringify(mockUser))
      
      return { success: true }
    }
  }

  const logout = () => {
    setToken(null)
    setUser(null)
    localStorage.removeItem('meteocity_token')
    localStorage.removeItem('meteocity_user')
    router.push('/login')
  }

  return (
    <AuthContext.Provider value={{ user, token, isLoading, login, register, logout }}>
      {children}
    </AuthContext.Provider>
  )
}

export function useAuth() {
  const context = useContext(AuthContext)
  if (!context) {
    throw new Error('useAuth must be used within an AuthProvider')
  }
  return context
}
