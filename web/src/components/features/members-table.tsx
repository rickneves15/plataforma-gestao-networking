'use client'

import type { Column, ColumnDef } from '@tanstack/react-table'
import { MoreHorizontal, Text } from 'lucide-react'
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
import { useMembers } from '~/hooks/use-members'
import { formatDate } from '~/lib/date'
import { Role, type User } from '~/schemas/user.schema'

export function MembersTable() {
  const router = useRouter()
  const { list } = useMembers()
  const [name] = useQueryState('name', parseAsString.withDefault(''))
  const [role] = useQueryState(
    'role',
    parseAsArrayOf(parseAsString).withDefault([]),
  )
  const users: User[] = list()

  // biome-ignore lint/correctness/useExhaustiveDependencies: <explanation>
  const columns = useMemo<ColumnDef<User>[]>(
    () => [
      {
        id: 'name',
        accessorKey: 'name',
        header: ({ column }: { column: Column<User, unknown> }) => (
          <DataTableColumnHeader column={column} label="Nome" />
        ),
        cell: ({ cell }) => <div>{cell.getValue<User['name']>()}</div>,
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
        header: ({ column }: { column: Column<User, unknown> }) => (
          <DataTableColumnHeader column={column} label="E-mail" />
        ),
        cell: ({ cell }) => {
          return <div>{cell.getValue<User['email']>()}</div>
        },
        meta: {
          label: 'E-mail',
        },
      },
      {
        id: 'business',
        accessorKey: 'business',
        header: ({ column }: { column: Column<User, unknown> }) => (
          <DataTableColumnHeader column={column} label="Empresa" />
        ),
        cell: ({ cell }) => {
          return <div>{cell.getValue<User['business']>()}</div>
        },
        meta: {
          label: 'Empresa',
        },
      },
      {
        id: 'role',
        accessorKey: 'role',
        header: ({ column }: { column: Column<User, unknown> }) => (
          <DataTableColumnHeader column={column} label="Role" />
        ),
        cell: ({ cell }: { cell: any }) => {
          const role = cell.getValue() as User['role']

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
              label: 'Administrador',
              value: Role.ADMIN,
            },
            {
              label: 'Membro',
              value: Role.MEMBER,
            },
          ],
        },
        enableColumnFilter: true,
        maxSize: 100,
      },
      {
        id: 'created_at',
        accessorKey: 'created_at',
        header: ({ column }: { column: Column<User, unknown> }) => (
          <DataTableColumnHeader column={column} label="Membro desde" />
        ),
        cell: ({ cell }) => {
          return <div>{formatDate(cell.getValue<User['created_at']>())}</div>
        },
      },
      {
        id: 'actions',
        cell: function Cell() {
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
                  onClick={() => {
                    router.push(`/dashboard/payments/new`)
                  }}
                >
                  Criar Cobrança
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
    return users.filter(user => {
      const matchesName =
        name === '' || user.name.toLowerCase().includes(name.toLowerCase())
      const matchesEmail =
        name === '' || user.email.toLowerCase().includes(name.toLowerCase())
      const matchesBusiness =
        name === '' || user.business.toLowerCase().includes(name.toLowerCase())
      const matchesRole = role.length === 0 || role.includes(user.role)

      return (matchesName || matchesEmail || matchesBusiness) && matchesRole
    })
  }, [name, role, users])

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
