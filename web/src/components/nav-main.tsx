'use client'

import type { Icon } from '@tabler/icons-react'
import { useCallback, useMemo } from 'react'
import {
  SidebarGroup,
  SidebarGroupContent,
  SidebarMenu,
  SidebarMenuButton,
  SidebarMenuItem,
} from '~/components/ui/sidebar'
import { Role } from '~/schemas/user.schema'
import { useAuthStore } from '~/store/use-auth-store'
import type { SidebarRoutesType } from './app-sidebar'

type NavMainProps = {
  items: SidebarRoutesType[]
}

export function NavMain({ items }: NavMainProps) {
  const { user } = useAuthStore()

  const isAdmin = useMemo(() => user?.role === Role.ADMIN, [user])
  const isMember = useMemo(() => user?.role === Role.MEMBER, [user])

  const listLinks = useCallback(
    (items: SidebarRoutesType[]) => {
      return items.map(item => {
        if (item.adminOnly && !isAdmin) return null
        if (item.membersOnly && !isMember) return null

        return (
          <SidebarMenuItem key={item.title}>
            <SidebarMenuButton asChild>
              <a href={item.url}>
                {item.icon && <item.icon className="mr-2 size-4" />}
                {item.title}
              </a>
            </SidebarMenuButton>
          </SidebarMenuItem>
        )
      })
    },
    [isAdmin, isMember],
  )

  return (
    <SidebarGroup>
      <SidebarGroupContent className="flex flex-col gap-2">
        <SidebarMenu>{listLinks(items)}</SidebarMenu>
      </SidebarGroupContent>
    </SidebarGroup>
  )
}
