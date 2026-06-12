import apiClient from "@/lib/apiClient"
import type { ApiResponse, PaginatedResponse, PaginationParams, User } from "../../types"

export interface UserCreatePayload {
  nom: string
  prenom: string
  email: string
  password: string
  role_id: number
  formation_id?: number | null
}

export interface UserUpdatePayload {
  nom?: string
  prenom?: string
  email?: string
  role_id?: number
  formation_id?: number | null
}

export interface UserListParams extends PaginationParams {
  role_id?: number
}

export const usersApi = {
  list: async (params?: UserListParams): Promise<PaginatedResponse<User>> => {
    const { data } = await apiClient.get("/admin/users", { params })
    return data
  },

  get: async (id: number): Promise<ApiResponse<User>> => {
    const { data } = await apiClient.get(`/admin/users/${id}`)
    return data
  },

  create: async (payload: UserCreatePayload): Promise<ApiResponse<User>> => {
    const { data } = await apiClient.post("/admin/users", payload)
    return data
  },

  update: async (id: number, payload: UserUpdatePayload): Promise<ApiResponse<User>> => {
    const { data } = await apiClient.put(`/admin/users/${id}`, payload)
    return data
  },

  delete: async (id: number): Promise<void> => {
    await apiClient.delete(`/admin/users/${id}`)
  }
}
