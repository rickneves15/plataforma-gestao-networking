import { AuthCard } from '~/components/auth-card'
import { SignInForm } from '~/components/forms/sign-in-form'

export default function SignInPage() {
  return (
    <AuthCard
      title="Entrar na Plataforma"
      description="Acesse sua conta para continuar participando da rede de
                networking empresarial."
    >
      <SignInForm />
    </AuthCard>
  )
}
