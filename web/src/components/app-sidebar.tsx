'use client'

import {
  type Icon,
  IconCamera,
  IconChartBar,
  IconDashboard,
  IconDatabase,
  IconFileAi,
  IconFileDescription,
  IconFileWord,
  IconFolder,
  IconHelp,
  IconInnerShadowTop,
  IconListDetails,
  IconReport,
  IconSearch,
  IconSettings,
  IconUsers,
} from '@tabler/icons-react'
import Link from 'next/link'
import type * as React from 'react'

import { NavMain } from '~/components/nav-main'
import { NavUser } from '~/components/nav-user'
import {
  Sidebar,
  SidebarContent,
  SidebarFooter,
  SidebarHeader,
  SidebarMenu,
  SidebarMenuButton,
  SidebarMenuItem,
} from '~/components/ui/sidebar'

export type SidebarRoutesType = {
  title: string
  url: string
  icon?: Icon
  adminOnly?: boolean
  membersOnly?: boolean
}

const sidebarRoutes: SidebarRoutesType[] = [
  {
    title: 'Dashboard',
    url: '/dashboard',
    icon: IconDashboard,
  },
  {
    title: 'Intenções',
    url: '/dashboard/intentions',
    icon: IconListDetails,
    adminOnly: true,
  },
  {
    title: 'Membros',
    url: '/dashboard/members',
    icon: IconUsers,
    adminOnly: true,
  },
  {
    title: 'Pagamentos',
    url: '/dashboard/payments',
    icon: IconFileWord,
    adminOnly: true,
  },
  {
    title: 'Indicações',
    url: '/dashboard/referrals',
    icon: IconReport,
    membersOnly: true,
  },
  {
    title: 'Reuniões',
    url: '/dashboard/meetings',
    icon: IconCamera,
    membersOnly: true,
  },
  {
    title: 'Cobranças',
    url: '/dashboard/charges',
    icon: IconFileAi,
    membersOnly: true,
  },
]

export function AppSidebar({ ...props }: React.ComponentProps<typeof Sidebar>) {
  return (
    <Sidebar collapsible="offcanvas" {...props}>
      <SidebarHeader>
        <SidebarMenu>
          <SidebarMenuItem>
            <SidebarMenuButton
              asChild
              className="data-[slot=sidebar-menu-button]:p-1.5!"
            >
              <Link href="/dashboard">
                <IconInnerShadowTop className="size-5!" />
                <span className="text-base font-semibold">Networking</span>
              </Link>
            </SidebarMenuButton>
          </SidebarMenuItem>
        </SidebarMenu>
      </SidebarHeader>
      <SidebarContent>
        <NavMain items={sidebarRoutes} />
      </SidebarContent>
      <SidebarFooter>
        <NavUser />
      </SidebarFooter>
    </Sidebar>
  )
}
