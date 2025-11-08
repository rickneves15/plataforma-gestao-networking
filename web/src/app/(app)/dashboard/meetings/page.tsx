'use client'

import Link from 'next/link'
import { MeetingsTable } from '~/components/features/meetings-table'
import { Button } from '~/components/ui/button'
import { Card, CardContent, CardHeader, CardTitle } from '~/components/ui/card'
import { useAuthStore } from '~/store/use-auth-store'

export default function MeetingsPage() {
  const { user } = useAuthStore()

  return (
    <div className="flex flex-1 flex-col">
      <div className="@container/main flex flex-1 flex-col gap-2">
        <div className="flex flex-col gap-4 py-4 md:gap-6 md:py-6">
          <div className="px-4 lg:px-6">
            <Card>
              <CardHeader className="flex flex-row items-center justify-between">
                <CardTitle>Reuniões</CardTitle>
                {user?.role === 'ADMIN' && (
                  <Link href="/dashboard/meetings/new">
                    <Button
                      className="cursor-pointer"
                      size="sm"
                      variant="outline"
                    >
                      Nova reunião
                    </Button>
                  </Link>
                )}
              </CardHeader>
              <CardContent>
                <MeetingsTable />
              </CardContent>
            </Card>
          </div>
        </div>
      </div>
    </div>
  )
}
