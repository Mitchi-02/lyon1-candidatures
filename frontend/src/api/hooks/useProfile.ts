"use client"

import { useQuery, useMutation, useQueryClient } from "@tanstack/react-query"
import { profileApi } from "../endpoints/profile"
import { queryKeys } from "../queryKeys"
import type { ProfileUpdatePayload, PasswordChangePayload } from "../types"

export function useProfile() {
  return useQuery({
    queryKey: queryKeys.profile.me(),
    queryFn: profileApi.getMe,
  })
}

export function useProfileUpdate() {
  const queryClient = useQueryClient()

  return useMutation({
    mutationFn: (payload: ProfileUpdatePayload) => profileApi.update(payload),
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: queryKeys.profile.all })
    },
  })
}

export function usePasswordChange() {
  return useMutation({
    mutationFn: (payload: PasswordChangePayload) => profileApi.changePassword(payload),
  })
}
