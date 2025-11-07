import Link from 'next/link'
import { AuthCard } from '~/components/auth-card'
import { IntentionForm } from '~/components/forms/intention-form'
import { Button } from '~/components/ui/button'

export default function Home() {
  return (
    <AuthCard
      title="Plataforma de Networking Empresarial"
      description="Faça parte de um grupo exclusivo para crescimento de negócios"
    >
      <IntentionForm />
      <div className="mt-6 text-center">
        <Link href="/sign-in">
          <Button className="cursor-pointer" variant="link">
            Já possui acesso? Entrar
          </Button>
        </Link>
      </div>
    </AuthCard>
  )
}
