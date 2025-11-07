'use client'

import { useAuth } from '~/providers/auth-provider'

export default function DashboardPage() {
  const { onSignOut } = useAuth()
  return (
    <>
      <h1>Dashboard Page</h1>
      <button type="button" onClick={onSignOut}>
        Sair
      </button>
    </>
  )
}
