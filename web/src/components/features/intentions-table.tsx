'use client'

import type { Column, ColumnDef } from '@tanstack/react-table'
import {
  CheckCircle,
  CircleEllipsis,
  MoreHorizontal,
  Text,
  XCircle,
} from 'lucide-react'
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
  DropdownMenuTrigger,
} from '~/components/ui/dropdown-menu'
import {
  Tooltip,
  TooltipContent,
  TooltipTrigger,
} from '~/components/ui/tooltip'
import { useDataTable } from '~/hooks/use-data-table'
import { useIntentions } from '~/hooks/use-intentions'
import { formatDate } from '~/lib/date'
import { cn } from '~/lib/utils'
import { type Intention, IntentionStatus } from '~/schemas/intension.schema'

export function IntentionTable() {
  const { list, approve, reject } = useIntentions()
  const [name] = useQueryState('name', parseAsString.withDefault(''))
  const [status] = useQueryState(
    'status',
    parseAsArrayOf(parseAsString).withDefault([]),
  )
  const intentions: Intention[] = list()

  const isAllowChangeStatus = (status: string) => {
    return status !== IntentionStatus.PENDING
  }

  // biome-ignore lint/correctness/useExhaustiveDependencies: <explanation>
  const columns = useMemo<ColumnDef<Intention>[]>(
    () => [
      {
        id: 'name',
        accessorKey: 'name',
        header: ({ column }: { column: Column<Intention, unknown> }) => (
          <DataTableColumnHeader column={column} label="Nome" />
        ),
        cell: ({ cell }) => <div>{cell.getValue<Intention['name']>()}</div>,
        meta: {
          label: 'Nome',
          placeholder: 'Procurar por nome...',
          variant: 'text',
          icon: Text,
        },
        enableColumnFilter: true,
      },
      {
        id: 'email',
        accessorKey: 'email',
        header: ({ column }: { column: Column<Intention, unknown> }) => (
          <DataTableColumnHeader column={column} label="E-mail" />
        ),
        cell: ({ cell }) => {
          return <div>{cell.getValue<Intention['email']>()}</div>
        },
        meta: {
          label: 'E-mail',
        },
      },
      {
        id: 'business',
        accessorKey: 'business',
        header: ({ column }: { column: Column<Intention, unknown> }) => (
          <DataTableColumnHeader column={column} label="Empresa" />
        ),
        cell: ({ cell }) => {
          return <div>{cell.getValue<Intention['business']>()}</div>
        },
        meta: {
          label: 'Empresa',
        },
      },
      {
        id: 'message',
        accessorKey: 'message',
        header: ({ column }: { column: Column<Intention, unknown> }) => (
          <DataTableColumnHeader column={column} label="Mensagem" />
        ),
        cell: ({ cell }) => {
          const message = cell.getValue<Intention['message']>() as string
          return (
            <Tooltip>
              <TooltipTrigger asChild>
                <div className="max-w-[300px] whitespace-normal wrap-break-words truncate line-clamp-3">
                  {message}
                </div>
              </TooltipTrigger>
              <TooltipContent className="max-w-[300px]">
                {message}
              </TooltipContent>
            </Tooltip>
          )
        },
        meta: {
          label: 'Mensagem',
        },
        maxSize: 300,
      },
      {
        id: 'status',
        accessorKey: 'status',
        header: ({ column }: { column: Column<Intention, unknown> }) => (
          <DataTableColumnHeader column={column} label="Status" />
        ),
        cell: ({ cell }: { cell: any }) => {
          const status = cell.getValue() as Intention['status']
          const Icon =
            status === 'approved'
              ? CheckCircle
              : status === 'pending'
                ? CircleEllipsis
                : XCircle

          return (
            <Badge
              variant="outline"
              className={cn('capitalize', {
                'bg-emerald-500': status === 'approved',
                'bg-amber-500': status === 'pending',
                'bg-rose-500': status === 'rejected',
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
            { label: 'Pendente', value: 'pending', icon: CircleEllipsis },
            { label: 'Aprovado', value: 'approved', icon: CheckCircle },
            { label: 'Rejeitado', value: 'rejected', icon: XCircle },
          ],
        },
        enableColumnFilter: true,
        maxSize: 100,
      },
      {
        id: 'created_at',
        accessorKey: 'created_at',
        header: ({ column }: { column: Column<Intention, unknown> }) => (
          <DataTableColumnHeader column={column} label="Data da Intenção" />
        ),
        cell: ({ cell }) => {
          return (
            <div>{formatDate(cell.getValue<Intention['created_at']>())}</div>
          )
        },
        meta: {
          label: 'Data da Intenção',
        },
      },
      {
        id: 'actions',
        cell: function Cell({ row }) {
          const { id, status } = row.original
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
                  className="text-emerald-500"
                  disabled={isAllowChangeStatus(status)}
                  onClick={() => {
                    if (isAllowChangeStatus(status)) return
                    approve(id)
                  }}
                >
                  Aprovar
                </DropdownMenuItem>
                <DropdownMenuItem
                  variant="destructive"
                  disabled={isAllowChangeStatus(status)}
                  onClick={() => {
                    if (isAllowChangeStatus(status)) return
                    reject(id)
                  }}
                >
                  Rejeitar
                </DropdownMenuItem>
              </DropdownMenuContent>
            </DropdownMenu>
          )
        },
        size: 32,
      },
    ],
    [approve, reject],
  )

  const filteredData = useMemo(() => {
    return intentions.filter(intention => {
      const matchesName =
        name === '' || intention.name.toLowerCase().includes(name.toLowerCase())
      const matchesEmail =
        name === '' ||
        intention.email.toLowerCase().includes(name.toLowerCase())
      const matchesBusiness =
        name === '' ||
        intention.business.toLowerCase().includes(name.toLowerCase())
      const matchesStatus =
        status.length === 0 || status.includes(intention.status)

      return (matchesName || matchesEmail || matchesBusiness) && matchesStatus
    })
  }, [intentions, name, status])

  const { table } = useDataTable({
    data: filteredData,
    columns,
    pageCount: 1,
    initialState: {
      sorting: [{ id: 'created_at', desc: true }],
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
