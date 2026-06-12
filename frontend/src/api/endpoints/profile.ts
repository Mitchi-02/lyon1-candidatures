import apiClient from "@/lib/apiClient"
import type {
  ApiResponse,
  User,
  ProfileUpdatePayload,
  PasswordChangePayload,
  MessageResponse,
} from "../types"

export const profileApi = {
  getMe: async (): Promise<ApiResponse<User>> => {
    const { data } = await apiClient.get("/profile")
    return data
  },

  update: async (payload: ProfileUpdatePayload): Promise<ApiResponse<User>> => {
    const { data } = await apiClient.put("/profile", payload)
    return data
  },

  changePassword: async (payload: PasswordChangePayload): Promise<MessageResponse> => {
    const { data } = await apiClient.put("/profile/password", payload)
    return data
  },
}
