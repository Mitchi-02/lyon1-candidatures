import { UserRole } from "@/api"

export const ROLE_ROUTES: Record<NonNullable<UserRole>, string> = {
  responsable: "/responsable",
  evaluateur: "/evaluateur",
  admin: "/admin"
}

export function getRoleDefaultRoute(role: UserRole): string {
  if (!role) return "/"
  return ROLE_ROUTES[role]
}
