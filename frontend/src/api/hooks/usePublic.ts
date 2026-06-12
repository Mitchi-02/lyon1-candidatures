import { useQuery } from "@tanstack/react-query"
import { publicApi } from "@/api/endpoints/public"

export function useSessionTypes() {
  return useQuery({
    queryKey: ["session-types"],
    queryFn: async () => {
      const response = await publicApi.getSessionTypes()
      return response.data.data
    }
  })
}

export function useSessionStatuses() {
  return useQuery({
    queryKey: ["session-statuses"],
    queryFn: async () => {
      const response = await publicApi.getSessionStatuses()
      return response.data.data
    }
  })
}

export function useRefusalReasons() {
  return useQuery({
    queryKey: ["refusal-reasons"],
    queryFn: async () => {
      const response = await publicApi.getRefusalReasons()
      return response.data.data
    }
  })
}

export function useCandidatureCategories() {
  return useQuery({
    queryKey: ["candidature-categories"],
    queryFn: async () => {
      const response = await publicApi.getCandidatureCategories()
      return response.data.data
    }
  })
}

export function useCandidatureEvaluations() {
  return useQuery({
    queryKey: ["candidature-evaluations"],
    queryFn: async () => {
      const response = await publicApi.getCandidatureEvaluations()
      return response.data.data
    }
  })
}

export function useCandidatureStatuts() {
  return useQuery({
    queryKey: ["candidature-statuts"],
    queryFn: async () => {
      const response = await publicApi.getCandidatureStatuts()
      return response.data.data
    }
  })
}

export function useUniversites() {
  return useQuery({
    queryKey: ["universites"],
    queryFn: async () => {
      const response = await publicApi.getUniversites()
      return response.data.data
    }
  })
}

export function useNiveaux() {
  return useQuery({
    queryKey: ["niveaux"],
    queryFn: async () => {
      const response = await publicApi.getNiveaux()
      return response.data.data
    }
  })
}

export function useBilanRecommandations() {
  return useQuery({
    queryKey: ["bilan-recommandations"],
    queryFn: async () => {
      const response = await publicApi.getBilanRecommandations()
      return response.data.data
    }
  })
}
