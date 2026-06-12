import apiClient from "@/lib/apiClient"

export interface ActivityFilters {
  page?: number
  page_size?: number
  search?: string
  date_filter?: "today" | "yesterday" | "week" | "month"
  type?: "evaluation" | "decision" | "import"
}

export interface ActivityItem {
  id: number
  type: string
  user: {
    name: string
    initials: string
  } | null
  action: string
  target?: string
  timestamp: string
  date: string
}

export interface ActivityResponse {
  data: ActivityItem[]
  meta: {
    total: number
    page: number
    page_size: number
  }
}

export const responsableActivitiesApi = {
  getActivities: async (params?: ActivityFilters): Promise<ActivityResponse> => {
    const { data } = await apiClient.get("/responsable/activities", { params })
    return data
  },
}
