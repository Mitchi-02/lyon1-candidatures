"use client"

import { useQuery } from "@tanstack/react-query"
import { rolesApi } from "../../endpoints/admin/roles"
import { queryKeys } from "../../queryKeys"

export function useRoles() {
  return useQuery({
    queryKey: queryKeys.roles.list(),
    queryFn: rolesApi.list,
  })
}
