import { NewReferralsDialog } from '~/components/features/new-referrals-dialog'
import { ReferralsReceivedTable } from '~/components/features/referrals-received-table'
import { ReferralsSentTable } from '~/components/features/referrals-sent-table'
import { Card, CardContent, CardHeader, CardTitle } from '~/components/ui/card'
import { Tabs, TabsContent, TabsList, TabsTrigger } from '~/components/ui/tabs'

export default function ReferralsPage() {
  return (
    <div className="flex flex-1 flex-col">
      <div className="@container/main flex flex-1 flex-col gap-2">
        <div className="flex flex-col gap-4 py-4 md:gap-6 md:py-6">
          <div className="px-4 lg:px-6">
            <Card>
              <CardHeader className="flex flex-row items-center justify-between">
                <CardTitle>Indicações</CardTitle>
                <NewReferralsDialog />
              </CardHeader>
              <CardContent>
                <Tabs defaultValue="received">
                  <TabsList className="w-full">
                    <TabsTrigger className="text-base" value="received">
                      Recebidas
                    </TabsTrigger>
                    <TabsTrigger className="text-base" value="sent">
                      Enviadas
                    </TabsTrigger>
                  </TabsList>
                  <TabsContent value="received">
                    <ReferralsReceivedTable />
                  </TabsContent>
                  <TabsContent value="sent">
                    <ReferralsSentTable />
                  </TabsContent>
                </Tabs>
              </CardContent>
            </Card>
          </div>
        </div>
      </div>
    </div>
  )
}
