import type { PropsWithChildren } from 'react'
import { AuthProvider } from './auth-provider'
import { Toaster } from '~/components/ui/sonner'

export function AppProvider({ children }: PropsWithChildren) {
  return (
    <AuthProvider>
      {children}
      <Toaster />
    </AuthProvider>
  )
}
