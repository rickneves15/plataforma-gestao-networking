import Link from 'next/link'
import { IntentionForm } from '~/components/forms/intention-form'
import { Button } from '~/components/ui/button'
import {
  Card,
  CardContent,
  CardDescription,
  CardHeader,
  CardTitle,
} from '~/components/ui/card'

export default function Home() {
  return (
    <main className="flex min-h-svh w-full items-center justify-center p-6 md:p-10">
      <div className="w-full max-w-sm">
        <div className="flex flex-col gap-6">
          <Card>
            <CardHeader>
              <CardTitle>Plataforma de Networking Empresarial</CardTitle>
              <CardDescription>
                Faça parte de um grupo exclusivo para crescimento de negócios
              </CardDescription>
            </CardHeader>
            <CardContent>
              <IntentionForm />
              <div className="mt-6 text-center">
                <Link href="/sign-in">
                  <Button className="cursor-pointer" variant="link">
                    Já possui acesso? Entrar
                  </Button>
                </Link>
              </div>
            </CardContent>
          </Card>
        </div>
      </div>
    </main>
  )
}
