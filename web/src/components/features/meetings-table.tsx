'use client'

import type { Column, ColumnDef } from '@tanstack/react-table'
import {
  CheckCircle,
  CircleEllipsis,
  Icon,
  MoreHorizontal,
  Text,
  User,
  Users,
  XCircle,
} from 'lucide-react'
import { parseAsArrayOf, parseAsString, useQueryState } from 'nuqs'
import { useMemo } from 'react'
import { toast } from 'sonner'
import { DataTable } from '~/components/data-table/data-table'
import { DataTableColumnHeader } from '~/components/data-table/data-table-column-header'
import { DataTableToolbar } from '~/components/data-table/data-table-toolbar'
import { Badge } from '~/components/ui/badge'
import { Button } from '~/components/ui/button'
import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuItem,
  DropdownMenuTrigger,
} from '~/components/ui/dropdown-menu'
import {
  Tooltip,
  TooltipContent,
  TooltipTrigger,
} from '~/components/ui/tooltip'
import { useDataTable } from '~/hooks/use-data-table'
import { useIntentions } from '~/hooks/use-intentions'
import { useMeetings } from '~/hooks/use-meetings'
import { formatDate } from '~/lib/date'
import { cn } from '~/lib/utils'
import { type Intention, IntentionStatus } from '~/schemas/intension.schema'
import type { Meeting } from '~/schemas/meeting'
import { Role } from '~/schemas/user.schema'
import { useAuthStore } from '~/store/use-auth-store'

export function MeetingsTable() {
  const { user } = useAuthStore()
  const { list, checkIn } = useMeetings()
  const [description] = useQueryState(
    'description',
    parseAsString.withDefault(''),
  )
  const [type] = useQueryState(
    'type',
    parseAsArrayOf(parseAsString).withDefault([]),
  )
  const meetings: Meeting[] = list()

  // biome-ignore lint/correctness/useExhaustiveDependencies: <explanation>
  const columns = useMemo<ColumnDef<Meeting>[]>(
    () => [
      {
        id: 'description',
        accessorKey: 'description',
        header: ({ column }: { column: Column<Meeting, unknown> }) => (
          <DataTableColumnHeader column={column} label="Descrição" />
        ),
        cell: ({ cell }) => (
          <div>{cell.getValue<Meeting['description']>()}</div>
        ),
        meta: {
          label: 'Descrição',
          placeholder: 'Procurar por descrição...',
          variant: 'text',
          icon: Text,
        },
        enableColumnFilter: true,
      },
      {
        id: 'date',
        accessorKey: 'date',
        header: ({ column }: { column: Column<Meeting, unknown> }) => (
          <DataTableColumnHeader column={column} label="Data" />
        ),
        cell: ({ cell }) => {
          return <div>{formatDate(cell.getValue<Meeting['date']>())}</div>
        },
        meta: {
          label: 'Data',
        },
      },
      {
        id: 'type',
        accessorKey: 'type',
        header: ({ column }: { column: Column<Meeting, unknown> }) => (
          <DataTableColumnHeader column={column} label="Type" />
        ),
        cell: ({ cell }) => {
          const type = cell.getValue<Meeting['type']>()
          const Icon = type === 'group' ? Users : User
          return (
            <Badge variant="outline">
              <Icon />
              {type}
            </Badge>
          )
        },
        meta: {
          label: 'Tipo',
          variant: 'multiSelect',
          options: [
            {
              label: 'Grupo',
              value: 'group',
              icon: Users,
            },
            {
              label: 'Um para um',
              value: 'one_on_one',
              icon: User,
            },
          ],
        },
        enableColumnFilter: true,
        maxSize: 100,
      },
      {
        id: 'actions',
        cell: function Cell({ row }) {
          const { id } = row.original
          return (
            <DropdownMenu>
              <DropdownMenuTrigger asChild>
                <Button variant="ghost" size="icon">
                  <MoreHorizontal className="size-4" />
                  <span className="sr-only">Abrir Menu</span>
                </Button>
              </DropdownMenuTrigger>
              <DropdownMenuContent align="end">
                <DropdownMenuItem
                  disabled={user?.role !== Role.MEMBER}
                  onClick={() => {
                    if (user?.role !== Role.MEMBER) return
                    checkIn(id)
                    toast.success('Presença marcada com sucesso!')
                  }}
                >
                  Marcar Presença
                </DropdownMenuItem>
              </DropdownMenuContent>
            </DropdownMenu>
          )
        },
        size: 32,
      },
    ],
    [user?.role],
  )

  const filteredData = useMemo(() => {
    return meetings.filter(meeting => {
      const matchesDescription =
        description === '' ||
        meeting.description.toLowerCase().includes(description.toLowerCase())
      const matchesType = type.length === 0 || type.includes(meeting.type)

      return matchesDescription && matchesType
    })
  }, [description, meetings, type])

  const { table } = useDataTable({
    data: filteredData,
    columns,
    pageCount: 1,
    initialState: {
      columnPinning: { right: ['actions'] },
    },
    getRowId: row => row.id,
  })
  return (
    <DataTable table={table}>
      <DataTableToolbar table={table} />
    </DataTable>
  )
}
