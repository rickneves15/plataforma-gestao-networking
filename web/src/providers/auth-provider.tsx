'use client'

import { useRouter } from 'next/navigation'
import { createContext, type ReactNode, useContext, useEffect } from 'react'
import { toast } from 'sonner'
import { logoutAction } from '~/actions/logout-action'
import { api } from '~/lib/api'
import {
  getLocalStorage,
  removeLocalStorage,
  setLocalStorage,
} from '~/lib/local-storage'
import type { User } from '~/schemas/user.schema'
import { useAuthStore } from '~/store/use-auth-store'

interface AuthContextType {
  onSignIn: (email: string, password: string) => Promise<void>
  onSignOut: () => Promise<void>
  onVerifyToken: () => Promise<void>
  isAuthenticated: boolean
}

const AuthContext = createContext<AuthContextType>({} as AuthContextType)

export const AuthProvider = ({ children }: { children: ReactNode }) => {
  const router = useRouter()
  const { token, setToken, setUser } = useAuthStore()

  const onSignIn = async (email: string, password: string) => {
    try {
      const response = await api.post('/auth/sign-in', {
        email,
        password,
      })
      toast.success(response.data?.message || 'Entrada efetuada com sucesso!')
      const { user, token } = response.data

      setUser(user)
      setToken(token)
      setLocalStorage('token', token)
      setLocalStorage('user', user)

      router.push('/dashboard')
    } catch (error: any) {
      const customMessage =
        (error?.response?.data?.message as string) ||
        'Erro ao entrar. Verifique seu e-mail e senha e tente novamente.'
      toast.error(customMessage)
    }
  }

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
        onSignIn,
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
