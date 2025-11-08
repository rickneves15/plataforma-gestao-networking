'use client'

import { useQuery } from '@tanstack/react-query'
import { Calendar, Clock, User, Users } from 'lucide-react'
import Link from 'next/link'
import { Badge } from '~/components/ui/badge'
import {
  Card,
  CardAction,
  CardDescription,
  CardFooter,
  CardHeader,
  CardTitle,
} from '~/components/ui/card'
import { api } from '~/lib/api'
import { formatDate, formatTime } from '~/lib/date'
import { type Meeting, MeetingType } from '~/schemas/meeting'
import { NextMeetingsCardSkeleton } from './next-meetings-card-skeleton'
import { Button } from './ui/button'

export function NextMeetingsCard() {
  const { data: meetings = [], isLoading } = useQuery({
    queryKey: ['meetings'],
    queryFn: async () => {
      const response = await api.get('meetings/checked-in')
      return response.data.meetings
    },
  })

  // Latest 4 meetings
  const meetingsToShow = meetings.slice().slice(0, 4)

  return (
    <div className="flex flex-1 flex-col px-6 ">
      <Card className="bg-card shadow-xs px-0 border-none">
        <div className="*:data-[slot=card]:from-primary/5 *:data-[slot=card]:to-card dark:*:data-[slot=card]:bg-card grid grid-cols-1 gap-4 px-4 *:data-[slot=card]:bg-gradient-to-t *:data-[slot=card]:shadow-xs lg:px-6 @xl/main:grid-cols-2 @5xl/main:grid-cols-4">
          {isLoading ? (
            <NextMeetingsCardSkeleton />
          ) : meetingsToShow.length === 0 ? (
            <Card className="@container/card col-span-1">
              <CardHeader>
                <CardDescription>Próximas reuniões</CardDescription>
                <CardTitle className="text-xl font-medium tabular-nums">
                  Nenhuma reunião marcada
                </CardTitle>
              </CardHeader>
              <CardFooter className="flex-col items-start gap-1.5 text-sm">
                <div className="text-muted-foreground">
                  Você ainda não marcou presença em nenhuma reunião.
                </div>
              </CardFooter>
            </Card>
          ) : (
            meetingsToShow.map((meeting: Meeting) => {
              const TypeIcon = meeting.type === MeetingType.GROUP ? Users : User
              return (
                <Card key={meeting.id} className="@container/card">
                  <CardHeader>
                    <CardDescription>Próxima reunião</CardDescription>
                    <CardTitle className="line-clamp-1 text-base font-semibold @[250px]/card:text-lg">
                      {meeting.description}
                    </CardTitle>
                    <CardAction>
                      <Badge variant="outline">
                        <TypeIcon className="mr-1 size-4" />
                        {meeting.type === MeetingType.GROUP ? 'Grupo' : '1:1'}
                      </Badge>
                    </CardAction>
                  </CardHeader>
                  <CardFooter className="flex-col items-start gap-1.5 text-sm">
                    <div className="flex gap-3 items-center">
                      <span className="flex items-center gap-1">
                        <Calendar className="size-4 text-muted-foreground" />
                        {formatDate(meeting.date)}
                      </span>
                      <span className="flex items-center gap-1">
                        <Clock className="size-4 text-muted-foreground" />
                        {formatTime(meeting.date)}
                      </span>
                    </div>
                  </CardFooter>
                </Card>
              )
            })
          )}

          <div className="col-span-full flex mt-2">
            <Link href="/dashboard/meetings" className="mx-auto w-full">
              <Button
                className="w-full cursor-pointer"
                size="sm"
                variant="outline"
              >
                Ver todas as reuniões
              </Button>
            </Link>
          </div>
        </div>
      </Card>
    </div>
  )
}
