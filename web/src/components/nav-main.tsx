'use client'

import type { Icon } from '@tabler/icons-react'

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

  const isAdmin = user?.role === Role.ADMIN

  return (
    <SidebarGroup>
      <SidebarGroupContent className="flex flex-col gap-2">
        <SidebarMenu>
          {items.map(item => {
            if (item.adminOnly && !isAdmin) return null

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
          })}
        </SidebarMenu>
      </SidebarGroupContent>
    </SidebarGroup>
  )
}
