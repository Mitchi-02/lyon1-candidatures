"use client"

import Link from "next/link"
import { useRouter, usePathname } from "next/navigation"
import { type ReactNode } from "react"
import { LayoutDashboard, FolderOpen, ClipboardCheck, BarChart3, Users, History, LogOut, User } from "lucide-react"

import { Avatar } from "@/components/ui/avatar"
import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuItem,
  DropdownMenuSeparator,
  DropdownMenuTrigger
} from "@/components/ui/dropdown-menu"
import { cn } from "@/lib/utils"

import { useSession } from "@/lib/hooks/useSession"

interface NavItem {
  label: string
  href: string
  icon: React.ElementType
}

const RESPONSABLE_NAV: NavItem[] = [
  { label: "Tableau de bord", href: "/responsable", icon: LayoutDashboard },
  { label: "Sessions", href: "/responsable/sessions", icon: FolderOpen },
  { label: "Évaluateurs", href: "/responsable/evaluateurs", icon: ClipboardCheck },
  { label: "Statistiques", href: "/responsable/statistiques", icon: BarChart3 },
  { label: "Historique", href: "/responsable/historique", icon: History }
]

const EVALUATEUR_NAV: NavItem[] = [
  { label: "Tableau de bord", href: "/evaluateur", icon: LayoutDashboard },
  { label: "Mes candidatures", href: "/evaluateur/candidatures", icon: Users },
  { label: "Historique", href: "/evaluateur/historique", icon: History }
]

export function DashboardLayout({ children }: { children: ReactNode }) {
  const { isResponsable, logout } = useSession()
  const router = useRouter()
  const pathname = usePathname()

  const navItems = isResponsable ? RESPONSABLE_NAV : EVALUATEUR_NAV
  const userName = isResponsable ? "Responsable" : "Évaluateur"
  const userRole = isResponsable ? "Responsable de Formation" : "Évaluateur"
  const userInitials = isResponsable ? "RF" : "EV"

  const handleLogout = () => {
    logout()
    router.push("/")
  }

  return (
    <div className="flex h-screen w-full flex-col overflow-hidden">
      <header className="border-border bg-card sticky top-0 z-50 w-full border-b transition-colors duration-200">
        <div className="mx-auto flex h-16 max-w-400 items-center justify-between px-6">
          <div className="flex items-center gap-8">
            <div className="flex flex-col">
              <h1 className="text-primary text-xl leading-normal font-bold tracking-tight">Plateforme Lyon 1</h1>
              <p className="text-muted-foreground text-[10px] leading-normal font-normal tracking-wider uppercase">
                Administration Lyon1
              </p>
            </div>
            <nav className="hidden items-center gap-1 md:flex">
              {navItems.map((item) => {
                const isActive = pathname === item.href
                return (
                  <Link
                    key={item.href}
                    href={item.href}
                    className={cn(
                      "group flex items-center gap-2 rounded-lg px-3 py-2 text-sm font-medium transition-colors",
                      isActive
                        ? "bg-primary/10 text-primary dark:bg-primary/20"
                        : "text-muted-foreground hover:bg-secondary hover:text-foreground"
                    )}
                  >
                    <item.icon className="h-5 w-5" />
                    <span>{item.label}</span>
                  </Link>
                )
              })}
            </nav>
          </div>
          <DropdownMenu>
            <DropdownMenuTrigger asChild>
              <div className="flex cursor-pointer items-center gap-3">
                <div className="hidden flex-col text-right sm:flex">
                  <p className="text-foreground text-xs font-bold">{userName}</p>
                  <p className="text-muted-foreground text-[10px]">{userRole}</p>
                </div>
                <Avatar fallback={userInitials} className="hover:bg-primary/30" />
              </div>
            </DropdownMenuTrigger>
            <DropdownMenuContent align="end" className="w-48">
              <DropdownMenuItem asChild>
                <Link
                  href={isResponsable ? "/responsable/profile" : "/evaluateur/profile"}
                  className="flex items-center gap-2"
                >
                  <User className="h-4 w-4" />
                  <span>Mon profil</span>
                </Link>
              </DropdownMenuItem>
              <DropdownMenuSeparator />
              <DropdownMenuItem onClick={handleLogout} className="flex items-center gap-2">
                <LogOut className="h-4 w-4" />
                <span>Changer de rôle</span>
              </DropdownMenuItem>
            </DropdownMenuContent>
          </DropdownMenu>
        </div>
      </header>
      <main className="bg-background relative flex-1 overflow-x-hidden overflow-y-auto">{children}</main>
    </div>
  )
}
