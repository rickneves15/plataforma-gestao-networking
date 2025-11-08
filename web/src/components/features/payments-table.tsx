'use client'

import type { Column, ColumnDef } from '@tanstack/react-table'
import { MoreHorizontal } from 'lucide-react'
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
  DropdownMenuTrigger,
} from '~/components/ui/dropdown-menu'
import { useDataTable } from '~/hooks/use-data-table'
import { usePayments } from '~/hooks/use-payments'
import { formatDate } from '~/lib/date'
import { formatPrice } from '~/lib/format'
import type { Payment } from '~/schemas/payment'

export function PaymentsTable() {
  const router = useRouter()
  const { list, pay } = usePayments()
  const [status] = useQueryState(
    'status',
    parseAsArrayOf(parseAsString).withDefault([]),
  )
  const payments: Payment[] = list()

  // biome-ignore lint/correctness/useExhaustiveDependencies: <explanation>
  const columns = useMemo<ColumnDef<Payment>[]>(
    () => [
      {
        id: 'amount',
        accessorKey: 'amount',
        header: ({ column }: { column: Column<Payment, unknown> }) => (
          <DataTableColumnHeader column={column} label="Valor" />
        ),
        cell: ({ cell }) => (
          <div>{formatPrice(cell.getValue<Payment['amount']>())}</div>
        ),
        meta: {
          label: 'Valor',
        },
        enableColumnFilter: true,
      },
      {
        id: 'dueDate',
        accessorKey: 'dueDate',
        header: ({ column }: { column: Column<Payment, unknown> }) => (
          <DataTableColumnHeader column={column} label="Data de vencimento" />
        ),
        cell: ({ cell }) => {
          return <div>{formatDate(cell.getValue<Payment['due_date']>())}</div>
        },
        meta: {
          label: 'Data de vencimento',
        },
      },
      {
        id: 'status',
        accessorKey: 'status',
        header: ({ column }: { column: Column<Payment, unknown> }) => (
          <DataTableColumnHeader column={column} label="Status" />
        ),
        cell: ({ cell }: { cell: any }) => {
          const role = cell.getValue() as Payment['status']

          return (
            <Badge variant="outline" className="capitalize">
              {role}
            </Badge>
          )
        },
        meta: {
          label: 'Role',
          variant: 'multiSelect',
          options: [
            {
              label: 'Pendente',
              value: 'pending',
            },
            {
              label: 'Pago',
              value: 'paid',
            },
            {
              label: 'Cancelado',
              value: 'canceled',
            },
          ],
        },
        enableColumnFilter: true,
        maxSize: 100,
      },
      {
        id: 'actions',
        cell: function Cell({ row }) {
          const { id, paid_at } = row.original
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
                  disabled={paid_at !== null}
                  onClick={() => {
                    pay(id)
                  }}
                >
                  Pagar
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
    return payments.filter(payment => {
      const matchesStatus =
        status.length === 0 || status.includes(payment.status)

      return matchesStatus
    })
  }, [status, payments])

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
