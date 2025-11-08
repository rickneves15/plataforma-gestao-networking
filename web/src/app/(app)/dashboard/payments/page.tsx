'use client'

import Link from 'next/link'
import { MeetingsTable } from '~/components/features/meetings-table'
import { PaymentsTable } from '~/components/features/payments-table'
import { Button } from '~/components/ui/button'
import { Card, CardContent, CardHeader, CardTitle } from '~/components/ui/card'
import { useAuthStore } from '~/store/use-auth-store'

export default function PaymentsPage() {
  const { user } = useAuthStore()

  if (user?.role === 'ADMIN') {
    return (
      <div className="flex flex-1 flex-col justify-center items-center bg-muted rounded-lg py-12 px-4">
        <div className="max-w-md text-center">
          <h2 className="text-2xl font-semibold mb-2 text-destructive">
            Acesso negado
          </h2>
          <p className="text-muted-foreground mb-6">
            Você não tem acesso a essa página.
          </p>
          <Button asChild variant="outline">
            <Link href="/dashboard">Voltar ao Dashboard</Link>
          </Button>
        </div>
      </div>
    )
  }

  return (
    <div className="flex flex-1 flex-col">
      <div className="@container/main flex flex-1 flex-col gap-2">
        <div className="flex flex-col gap-4 py-4 md:gap-6 md:py-6">
          <div className="px-4 lg:px-6">
            <Card>
              <CardHeader className="flex flex-row items-center justify-between">
                <CardTitle>Pagamentos</CardTitle>
              </CardHeader>
              <CardContent>
                <PaymentsTable />
              </CardContent>
            </Card>
          </div>
        </div>
      </div>
    </div>
  )
}
