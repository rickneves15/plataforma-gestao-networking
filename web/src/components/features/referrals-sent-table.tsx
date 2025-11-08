'use client'

import type { Column, ColumnDef } from '@tanstack/react-table'
import {
  CheckCircle,
  CircleEllipsis,
  CirclePlus,
  CircleX,
  Text,
} from 'lucide-react'
import { useRouter } from 'next/navigation'
import { parseAsArrayOf, parseAsString, useQueryState } from 'nuqs'
import { useMemo } from 'react'
import { DataTable } from '~/components/data-table/data-table'
import { DataTableColumnHeader } from '~/components/data-table/data-table-column-header'
import { DataTableToolbar } from '~/components/data-table/data-table-toolbar'
import { Badge } from '~/components/ui/badge'
import { useDataTable } from '~/hooks/use-data-table'
import { useReferrals } from '~/hooks/use-referrals'
import { formatDate } from '~/lib/date'
import { cn } from '~/lib/utils'
import { type ReferralSent, ReferralStatus } from '~/schemas/referrals'

export function ReferralsSentTable() {
  const router = useRouter()
  const { listSent } = useReferrals()
  const [name] = useQueryState('name', parseAsString.withDefault(''))
  const [status] = useQueryState(
    'status',
    parseAsArrayOf(parseAsString).withDefault([]),
  )
  const referrals: ReferralSent[] = listSent()

  // biome-ignore lint/correctness/useExhaustiveDependencies: <explanation>
  const columns = useMemo<ColumnDef<ReferralSent>[]>(
    () => [
      {
        id: 'name',
        accessorKey: 'toUser.name',
        header: ({ column }: { column: Column<ReferralSent, unknown> }) => (
          <DataTableColumnHeader column={column} label="Nome" />
        ),
        cell: ({ cell }) => (
          <div>{cell.getValue<ReferralSent['toUser']['name']>()}</div>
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
        id: 'business',
        accessorKey: 'toUser.business',
        header: ({ column }: { column: Column<ReferralSent, unknown> }) => (
          <DataTableColumnHeader column={column} label="Empresa" />
        ),
        cell: ({ cell }) => {
          return (
            <div>{cell.getValue<ReferralSent['toUser']['business']>()}</div>
          )
        },
        meta: {
          label: 'Empresa',
        },
      },
      {
        id: 'status',
        accessorKey: 'status',
        header: ({ column }: { column: Column<ReferralSent, unknown> }) => (
          <DataTableColumnHeader column={column} label="status" />
        ),
        cell: ({ cell }: { cell: any }) => {
          const status = cell.getValue() as ReferralSent['status']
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
        header: ({ column }: { column: Column<ReferralSent, unknown> }) => (
          <DataTableColumnHeader column={column} label="Data da Indicação" />
        ),
        cell: ({ cell }) => {
          return (
            <div>{formatDate(cell.getValue<ReferralSent['createdAt']>())}</div>
          )
        },
        meta: {
          label: 'Data da Indicação',
        },
      },
    ],
    [router],
  )

  const filteredData = useMemo(() => {
    return referrals?.filter(referral => {
      const matchesName =
        name === '' ||
        referral.toUser.name.toLowerCase().includes(name.toLowerCase())
      const matchesStatus =
        status.length === 0 || status.includes(referral.status)

      return matchesName && matchesStatus
    })
  }, [referrals, name, status])

  const { table } = useDataTable({
    data: filteredData,
    columns,
    pageCount: 2,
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
