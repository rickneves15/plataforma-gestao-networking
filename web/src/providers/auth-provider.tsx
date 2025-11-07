'use client'

import { useRouter } from 'next/navigation'
import { createContext, type ReactNode, useContext, useEffect } from 'react'
import { logoutAction } from '~/actions/logout-action'
import { api } from '~/lib/api'
import { getLocalStorage, removeLocalStorage } from '~/lib/local-storage'
import type { User } from '~/schemas/user.schema'
import { useAuthStore } from '~/store/use-auth-store'

interface AuthContextType {
  onSignOut: () => Promise<void>
  onVerifyToken: () => Promise<void>
  isAuthenticated: boolean
}

const AuthContext = createContext<AuthContextType>({} as AuthContextType)

export const AuthProvider = ({ children }: { children: ReactNode }) => {
  const router = useRouter()
  const { token, setToken, setUser } = useAuthStore()

  const onSignOut = async () => {
    removeLocalStorage('token')
    removeLocalStorage('user')
    setToken(null)
    setUser(null)
    await logoutAction()
    router.replace('/sign-in')
  }

  const onVerifyToken = async () => {
    try {
      const response = await api.get('/auth/verify')
      setUser(response.data.user)
      setToken(response.data.token)
    } catch (error) {
      onSignOut()
    }
  }

  useEffect(() => {
    const storedToken = getLocalStorage<string>('token')
    const storedUser = getLocalStorage<User>('user')
    if (storedToken && storedUser) {
      setToken(storedToken)
      setUser(storedUser)
    }
  }, [setToken, setUser])

  return (
    <AuthContext.Provider
      value={{
        onSignOut,
        onVerifyToken,
        isAuthenticated: !!token,
      }}
    >
      {children}
    </AuthContext.Provider>
  )
}

export const useAuth = () => {
  const context = useContext(AuthContext)

  if (!context) {
    throw new Error('useAuth must be used within an AuthProvider')
  }

  return context
}
