'use client'

import type { Column, ColumnDef } from '@tanstack/react-table'
import {
  Check,
  CheckCircle,
  CircleEllipsis,
  CirclePlus,
  CircleX,
  Handshake,
  MoreHorizontal,
  Text,
  X,
} from 'lucide-react'
import { useRouter } from 'next/navigation'
import { parseAsArrayOf, parseAsString, useQueryState } from 'nuqs'
import { useMemo } from 'react'
import { DataTable } from '~/components/data-table/data-table'
import { DataTableColumnHeader } from '~/components/data-table/data-table-column-header'
import { DataTableToolbar } from '~/components/data-table/data-table-toolbar'
import { Badge } from '~/components/ui/badge'
import { Button } from '~/components/ui/button'
import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuItem,
  DropdownMenuLabel,
  DropdownMenuSeparator,
  DropdownMenuTrigger,
} from '~/components/ui/dropdown-menu'
import { useDataTable } from '~/hooks/use-data-table'
import { useReferrals } from '~/hooks/use-referrals'
import { formatDate } from '~/lib/date'
import { cn } from '~/lib/utils'
import { type ReferralReceived, ReferralStatus } from '~/schemas/referrals'

export function ReferralsReceivedTable() {
  const router = useRouter()
  const { listReceived, updateStatus } = useReferrals()
  const [name] = useQueryState('name', parseAsString.withDefault(''))
  const [status] = useQueryState(
    'status',
    parseAsArrayOf(parseAsString).withDefault([]),
  )
  const referrals: ReferralReceived[] = listReceived()

  // biome-ignore lint/correctness/useExhaustiveDependencies: <explanation>
  const columns = useMemo<ColumnDef<ReferralReceived>[]>(
    () => [
      {
        id: 'name',
        accessorKey: 'fromUser.name',
        header: ({ column }: { column: Column<ReferralReceived, unknown> }) => (
          <DataTableColumnHeader column={column} label="Nome" />
        ),
        cell: ({ cell }) => (
          <div>{cell.getValue<ReferralReceived['fromUser']['name']>()}</div>
        ),
        meta: {
          label: 'Nome',
          placeholder: 'Procurar por nome...',
          variant: 'text',
          icon: Text,
        },
        enableColumnFilter: true,
      },
      {
        id: 'fromUser.business',
        accessorKey: 'fromUser.business',
        header: ({ column }: { column: Column<ReferralReceived, unknown> }) => (
          <DataTableColumnHeader column={column} label="Empresa" />
        ),
        cell: ({ cell }) => {
          return (
            <div>
              {cell.getValue<ReferralReceived['fromUser']['business']>()}
            </div>
          )
        },
        meta: {
          label: 'Empresa',
        },
      },
      {
        id: 'status',
        accessorKey: 'status',
        header: ({ column }: { column: Column<ReferralReceived, unknown> }) => (
          <DataTableColumnHeader column={column} label="status" />
        ),
        cell: ({ cell }: { cell: any }) => {
          const status = cell.getValue() as ReferralReceived['status']
          let Icon: any
          switch (status) {
            case ReferralStatus.NEW:
              Icon = CirclePlus
              break
            case ReferralStatus.IN_PROGRESS:
              Icon = CircleEllipsis
              break
            case ReferralStatus.COMPLETED:
              Icon = CheckCircle
              break
            case ReferralStatus.LOST:
              Icon = CircleX
              break
          }

          return (
            <Badge
              variant="outline"
              className={cn('capitalize', {
                'bg-blue-500 text-white': status === ReferralStatus.IN_PROGRESS,
                'bg-green-500 text-white': status === ReferralStatus.COMPLETED,
                'bg-red-500 text-white': status === ReferralStatus.LOST,
              })}
            >
              <Icon />
              {status}
            </Badge>
          )
        },
        meta: {
          label: 'Status',
          variant: 'multiSelect',
          options: [
            {
              label: 'Novo',
              value: ReferralStatus.NEW,
              icon: CirclePlus,
            },
            {
              label: 'Em andamento',
              value: ReferralStatus.IN_PROGRESS,
              icon: CircleEllipsis,
            },
            {
              label: 'Concluído',
              value: ReferralStatus.COMPLETED,
              icon: CheckCircle,
            },
            {
              label: 'Perdido',
              value: ReferralStatus.LOST,
              icon: CircleX,
            },
          ],
        },
        enableColumnFilter: true,
        maxSize: 100,
      },
      {
        id: 'createdAt',
        accessorKey: 'createdAt',
        header: ({ column }: { column: Column<ReferralReceived, unknown> }) => (
          <DataTableColumnHeader column={column} label="Data da Indicação" />
        ),
        cell: ({ cell }) => {
          return (
            <div>
              {formatDate(cell.getValue<ReferralReceived['createdAt']>())}
            </div>
          )
        },
        meta: {
          label: 'Data da Indicação',
        },
      },
      {
        id: 'actions',
        cell: function Cell({ row }) {
          const { id, status, thanks } = row.original
          return (
            <DropdownMenu>
              <DropdownMenuTrigger asChild>
                <Button variant="ghost" size="icon">
                  <MoreHorizontal className="size-4" />
                  <span className="sr-only">Abrir Menu</span>
                </Button>
              </DropdownMenuTrigger>
              <DropdownMenuContent align="end">
                <DropdownMenuLabel>Ações</DropdownMenuLabel>
                <DropdownMenuSeparator />
                <DropdownMenuItem
                  disabled={
                    status === ReferralStatus.COMPLETED ||
                    status === ReferralStatus.LOST ||
                    status === ReferralStatus.IN_PROGRESS ||
                    !!thanks
                  }
                  className="text-blue-500"
                  onClick={() => {
                    updateStatus({
                      id,
                      status: ReferralStatus.IN_PROGRESS,
                    })
                  }}
                >
                  <CircleEllipsis className="mr-2 size-4" />
                  Marcar como "Em progresso"
                </DropdownMenuItem>
                <DropdownMenuItem
                  disabled={
                    status === ReferralStatus.COMPLETED ||
                    status === ReferralStatus.LOST ||
                    !!thanks
                  }
                  className="text-green-500"
                  onClick={() => {
                    updateStatus({
                      id,
                      status: ReferralStatus.COMPLETED,
                    })
                  }}
                >
                  <CheckCircle className="mr-2 size-4" />
                  Marcar como "Concluido"
                </DropdownMenuItem>
                <DropdownMenuItem
                  disabled={status === ReferralStatus.COMPLETED || !!thanks}
                  className="text-red-500"
                  onClick={() => {
                    updateStatus({
                      id,
                      status: ReferralStatus.LOST,
                    })
                  }}
                >
                  <CircleX className="mr-2 size-4" />
                  Marcar como "Perdido"
                </DropdownMenuItem>
                <DropdownMenuItem
                  disabled={status !== ReferralStatus.COMPLETED || !!thanks}
                  onClick={() => {
                    router.push(`/dashboard/referrals/${id}/thank-you`)
                  }}
                >
                  <Handshake className="mr-2 size-4" />
                  Adicionar um agradecimento
                </DropdownMenuItem>
              </DropdownMenuContent>
            </DropdownMenu>
          )
        },
        size: 32,
      },
    ],
    [router],
  )

  const filteredData = useMemo(() => {
    return referrals?.filter(referral => {
      const matchesName =
        name === '' ||
        referral.fromUser.name.toLowerCase().includes(name.toLowerCase())
      const matchesStatus =
        status.length === 0 || status.includes(referral.status)

      return matchesName && matchesStatus
    })
  }, [referrals, name, status])

  const { table } = useDataTable({
    data: filteredData,
    columns,
    pageCount: 1,
    initialState: {
      sorting: [{ id: 'createdAt', desc: true }],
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
