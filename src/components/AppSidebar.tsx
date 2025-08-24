
"use client";

import { usePathname } from 'next/navigation';
import { 
  Sidebar, 
  SidebarHeader, 
  SidebarContent, 
  SidebarMenu, 
  SidebarMenuItem, 
  SidebarMenuButton,
  SidebarFooter
} from '@/components/ui/sidebar';
import {
  LayoutDashboard,
  Wallet,
  ArrowDownCircle,
  ArrowUpCircle,
  Target,
  Bot,
  Landmark,
  LogOut,
} from 'lucide-react';
import Link from 'next/link';
import { useAuth } from '@/context/AuthContext';
import { Button } from './ui/button';

const menuItems = [
  { href: '/dashboard', label: 'Dashboard', icon: LayoutDashboard },
  { href: '/expenses', label: 'Expenses', icon: ArrowDownCircle },
  { href: '/income', label: 'Income', icon: ArrowUpCircle },
  { href: '/budgets', label: 'Budgets', icon: Wallet },
  { href: '/goals', label: 'Savings Goals', icon: Target },
  { href: '/ai-advisor', label: 'AI Advisor', icon: Bot },
];

export default function AppSidebar() {
  const pathname = usePathname();
  const { logout } = useAuth();

  return (
    <Sidebar>
      <SidebarHeader>
        <div className="flex items-center gap-2 p-2">
            <Landmark className="w-8 h-8 text-primary" />
            <h1 className="text-xl font-bold">FinanceFlow</h1>
        </div>
      </SidebarHeader>
      <SidebarContent>
        <SidebarMenu>
          {menuItems.map((item) => (
            <SidebarMenuItem key={item.href}>
              <Link href={item.href}>
                <SidebarMenuButton asChild isActive={pathname === item.href}>
                    <span>
                      <item.icon />
                      <span>{item.label}</span>
                    </span>
                </SidebarMenuButton>
              </Link>
            </SidebarMenuItem>
          ))}
        </SidebarMenu>
      </SidebarContent>
      <SidebarFooter>
        <Button variant="ghost" onClick={logout} className="w-full justify-start">
          <LogOut />
          <span>Logout</span>
        </Button>
      </SidebarFooter>
    </Sidebar>
  );
}
