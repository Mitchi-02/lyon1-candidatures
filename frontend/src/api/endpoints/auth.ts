import apiGuest from "@/lib/apiGuest"
import type { AuthResponse, UserRole } from "../types"

export const authApi = {
  login: async (role: UserRole): Promise<AuthResponse> => {
    const { data } = await apiGuest.post("/auth", { role })
    return data
  }
}
