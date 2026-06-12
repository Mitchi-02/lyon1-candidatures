import apiClient from "@/lib/apiClient"
import type { ApiResponse, Role, UserRole } from "../../types"

export const rolesApi = {
  list: async (): Promise<ApiResponse<Role[]>> => {
    const { data } = await apiClient.get("/admin/roles")
    return data
  }
}
