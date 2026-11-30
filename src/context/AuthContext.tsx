import React, { createContext, useContext, useEffect, useState } from 'react'
import pb from '@/lib/pocketbase/client'
import type { User } from '@/types/tv'

interface AuthContextType {
  user: User | null
  token: string | null
  isLoading: boolean
  login: (email: string, pass: string) => Promise<{ success: boolean; error?: string }>
  register: (
    email: string,
    pass: string,
    name: string,
  ) => Promise<{ success: boolean; error?: string }>
  logout: () => void
  refreshUser: () => void
}

const AuthContext = createContext<AuthContextType | undefined>(undefined)

export function AuthProvider({ children }: { children: React.ReactNode }) {
  const [user, setUser] = useState<User | null>(null)
  const [token, setToken] = useState<string | null>(null)
  const [isLoading, setIsLoading] = useState(true)

  const syncAuth = () => {
    if (pb.authStore.isValid && pb.authStore.record) {
      setUser({
        id: pb.authStore.record.id,
        email: pb.authStore.record.email,
        name: (pb.authStore.record.name as string) || '',
        avatar: (pb.authStore.record.avatar as string) || '',
      })
      setToken(pb.authStore.token)
    } else {
      setUser(null)
      setToken(null)
    }
  }

  useEffect(() => {
    syncAuth()
    setIsLoading(false)

    const unsubscribe = pb.authStore.onChange(() => {
      syncAuth()
    })

    return () => {
      unsubscribe()
    }
  }, [])

  const login = async (email: string, pass: string) => {
    try {
      await pb.collection('users').authWithPassword(email, pass)
      syncAuth()
      return { success: true }
    } catch (err: unknown) {
      console.error('Falha de login:', err)
      const message = err instanceof Error ? err.message : 'Falha ao autenticar'
      return { success: false, error: message }
    }
  }

  const register = async (email: string, pass: string, name: string) => {
    try {
      await pb.collection('users').create({
        email,
        password: pass,
        passwordConfirm: pass,
        name,
      })
      // Automatically login after signup
      await pb.collection('users').authWithPassword(email, pass)
      syncAuth()
      return { success: true }
    } catch (err: unknown) {
      console.error('Falha ao registrar:', err)
      const message = err instanceof Error ? err.message : 'Erro ao criar conta'
      return { success: false, error: message }
    }
  }

  const logout = () => {
    pb.authStore.clear()
    syncAuth()
  }

  const refreshUser = () => {
    syncAuth()
  }

  return (
    <AuthContext.Provider value={{ user, token, isLoading, login, register, logout, refreshUser }}>
      {children}
    </AuthContext.Provider>
  )
}

export function useAuth() {
  const context = useContext(AuthContext)
  if (!context) {
    throw new Error('useAuth deve ser usado dentro de AuthProvider')
  }
  return context
}
