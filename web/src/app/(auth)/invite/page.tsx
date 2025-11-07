import { QueryClient } from '@tanstack/react-query'
import { AuthCard } from '~/components/auth-card'
import { AcceptInviteForm } from '~/components/forms/accept-invite-form'
import { api } from '~/lib/api'

export default async function AcceptInvitePage({
  searchParams,
}: {
  searchParams: Promise<{ token: string | undefined }>
}) {
  const queryClient = new QueryClient()
  const token = (await searchParams).token

  await queryClient.prefetchQuery({
    queryKey: ['posts'],
    queryFn: async () => await api.get(`invites/${token}`),
  })

  return (
    <AuthCard
      title="Complete seu cadastro"
      description="Preencha seus dados para aceitar o convite e criar sua conta."
    >
      <AcceptInviteForm token={token} />
    </AuthCard>
  )
}
