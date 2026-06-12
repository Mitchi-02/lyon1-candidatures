"use client"

import { useMutation } from "@tanstack/react-query"
import { authApi } from "../endpoints/auth"
import { setSession } from "@/lib/utils"
import { UserRole } from "../types"

export function useLogin() {
  return useMutation({
    mutationFn: (role: UserRole) => authApi.login(role),
    onSuccess: (data) => {
      setSession(data)
    }
  })
}
