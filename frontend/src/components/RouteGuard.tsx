"use client"

import { useRouter } from "next/navigation"
import { useEffect, type ReactNode } from "react"
import { useSession } from "@/lib/hooks/useSession"
import { getRoleDefaultRoute } from "@/routes"
import { UserRole } from "@/api"

interface RouteGuardProps {
  children: ReactNode
  allowedRoles?: UserRole[]
  redirectTo?: string
}

export function RouteGuard({ children, allowedRoles, redirectTo = "/" }: RouteGuardProps) {
  const { user } = useSession()
  const router = useRouter()

  useEffect(() => {
    //still loading from LS
    if (user === undefined) {
      return
    }

    if (!user) {
      router.replace(redirectTo)
      return
    }

    if (allowedRoles && !allowedRoles.includes(user.role.nom)) {
      router.replace(getRoleDefaultRoute(user.role.nom))
    }
  }, [user, allowedRoles, redirectTo, router])

  if (!user?.role) {
    return null
  }

  if (allowedRoles && !allowedRoles.includes(user.role.nom)) {
    return null
  }

  return <>{children}</>
}

export function ResponsableGuard({ children }: { children: ReactNode }) {
  return <RouteGuard allowedRoles={["responsable"]}>{children}</RouteGuard>
}

export function EvaluateurGuard({ children }: { children: ReactNode }) {
  return <RouteGuard allowedRoles={["evaluateur"]}>{children}</RouteGuard>
}

export function AdminGuard({ children }: { children: ReactNode }) {
  return <RouteGuard allowedRoles={["admin"]}>{children}</RouteGuard>
}
