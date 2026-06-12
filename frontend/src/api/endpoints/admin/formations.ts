import apiClient from "@/lib/apiClient"
import type { ApiResponse, PaginatedResponse, PaginationParams, Formation, FormationCreatePayload, FormationUpdatePayload } from "../../types"

export const formationsApi = {
  list: async (params?: PaginationParams): Promise<PaginatedResponse<Formation>> => {
    const { data } = await apiClient.get("/admin/formations", { params })
    return data
  },

  get: async (id: number): Promise<ApiResponse<Formation>> => {
    const { data } = await apiClient.get(`/admin/formations/${id}`)
    return data
  },

  create: async (payload: FormationCreatePayload): Promise<ApiResponse<Formation>> => {
    const { data } = await apiClient.post("/admin/formations", payload)
    return data
  },

  update: async (id: number, payload: FormationUpdatePayload): Promise<ApiResponse<Formation>> => {
    const { data } = await apiClient.put(`/admin/formations/${id}`, payload)
    return data
  },

  delete: async (id: number): Promise<void> => {
    await apiClient.delete(`/admin/formations/${id}`)
  },
}
