import { NuqsAdapter } from 'nuqs/adapters/next/app'
import type { PropsWithChildren } from 'react'
import { Toaster } from '~/components/ui/sonner'
import { AuthProvider } from './auth-provider'
import { ReactQueryProvider } from './react-query-provider'

export function AppProvider({ children }: PropsWithChildren) {
  return (
    <NuqsAdapter>
      <ReactQueryProvider>
        <AuthProvider>
          {children}
          <Toaster />
        </AuthProvider>
      </ReactQueryProvider>
    </NuqsAdapter>
  )
}
