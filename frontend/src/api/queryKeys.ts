import type { PaginationParams } from "./types"

export const queryKeys = {
  profile: {
    all: ["profile"] as const,
    me: () => [...queryKeys.profile.all, "me"] as const
  },
  evaluateurs: {
    all: ["evaluateurs"] as const,
    list: (search?: string) => [...queryKeys.evaluateurs.all, "list", search] as const,
    detail: (id: number) => [...queryKeys.evaluateurs.all, "detail", id] as const
  },
  typesCandidatures: {
    all: ["typesCandidatures"] as const,
    list: (params?: PaginationParams) => [...queryKeys.typesCandidatures.all, "list", params] as const,
    detail: (id: number) => [...queryKeys.typesCandidatures.all, "detail", id] as const
  },
  bilanRecommandations: {
    all: ["bilanRecommandations"] as const,
    list: (params?: PaginationParams) => [...queryKeys.bilanRecommandations.all, "list", params] as const,
    detail: (id: number) => [...queryKeys.bilanRecommandations.all, "detail", id] as const
  },
  universites: {
    all: ["universites"] as const,
    list: (params?: PaginationParams) => [...queryKeys.universites.all, "list", params] as const,
    detail: (id: number) => [...queryKeys.universites.all, "detail", id] as const
  },
  niveaux: {
    all: ["niveaux"] as const,
    list: (params?: PaginationParams) => [...queryKeys.niveaux.all, "list", params] as const,
    detail: (id: number) => [...queryKeys.niveaux.all, "detail", id] as const
  },
  statuts: {
    all: ["statuts"] as const,
    list: (params?: PaginationParams) => [...queryKeys.statuts.all, "list", params] as const,
    detail: (id: number) => [...queryKeys.statuts.all, "detail", id] as const
  },
  sessionStatuses: {
    all: ["sessionStatuses"] as const,
    list: (params?: PaginationParams) => [...queryKeys.sessionStatuses.all, "list", params] as const,
    detail: (id: number) => [...queryKeys.sessionStatuses.all, "detail", id] as const
  },
  refusalReasons: {
    all: ["refusalReasons"] as const,
    list: (params?: PaginationParams) => [...queryKeys.refusalReasons.all, "list", params] as const,
    detail: (id: number) => [...queryKeys.refusalReasons.all, "detail", id] as const
  },
  categories: {
    all: ["categories"] as const,
    list: (params?: PaginationParams) => [...queryKeys.categories.all, "list", params] as const,
    detail: (id: number) => [...queryKeys.categories.all, "detail", id] as const
  },
  evaluations: {
    all: ["evaluations"] as const,
    list: (params?: PaginationParams) => [...queryKeys.evaluations.all, "list", params] as const,
    detail: (id: number) => [...queryKeys.evaluations.all, "detail", id] as const
  },
  formations: {
    all: ["formations"] as const,
    list: (params?: PaginationParams) => [...queryKeys.formations.all, "list", params] as const,
    detail: (id: number) => [...queryKeys.formations.all, "detail", id] as const
  },
  roles: {
    all: ["roles"] as const,
    list: () => [...queryKeys.roles.all, "list"] as const
  },
  users: {
    all: ["users"] as const,
    list: (params?: PaginationParams & { role_id?: number }) => [...queryKeys.users.all, "list", params] as const,
    detail: (id: number) => [...queryKeys.users.all, "detail", id] as const
  },
  sessions: {
    all: ["sessions"] as const,
    list: (params?: PaginationParams) => [...queryKeys.sessions.all, "list", params] as const,
    detail: (id: number) => [...queryKeys.sessions.all, "detail", id] as const
  },
  responsableSessions: {
    all: ["responsableSessions"] as const,
    list: (params?: PaginationParams) => [...queryKeys.responsableSessions.all, "list", params] as const,
    detail: (id: number) => [...queryKeys.responsableSessions.all, "detail", id] as const
  },
  responsableCandidatures: {
    all: ["responsableCandidatures"] as const,
    list: (params?: PaginationParams & { session_id?: number }) =>
      [...queryKeys.responsableCandidatures.all, "list", params] as const,
    detail: (id: number) => [...queryKeys.responsableCandidatures.all, "detail", id] as const,
    stats: (sessionId: number) => [...queryKeys.responsableCandidatures.all, "stats", sessionId] as const,
    universiteStats: (candidatureId: number) =>
      [...queryKeys.responsableCandidatures.all, "universiteStats", candidatureId] as const,
    universiteHistory: (candidatureId: number) =>
      [...queryKeys.responsableCandidatures.all, "universiteHistory", candidatureId] as const
  },
  evaluateurSessions: {
    all: ["evaluateurSessions"] as const,
    list: (params?: PaginationParams) => [...queryKeys.evaluateurSessions.all, "list", params] as const,
    detail: (id: number) => [...queryKeys.evaluateurSessions.all, "detail", id] as const
  },
  evaluateurCandidatures: {
    all: ["evaluateurCandidatures"] as const,
    lists: () => [...queryKeys.evaluateurCandidatures.all, "list"] as const,
    list: (params?: PaginationParams & { session_id?: number; statut_id?: number; categorie_id?: number }) =>
      [...queryKeys.evaluateurCandidatures.all, "list", params] as const,
    detail: (id: number) => [...queryKeys.evaluateurCandidatures.all, "detail", id] as const,
    stats: (sessionId: number) => [...queryKeys.evaluateurCandidatures.all, "stats", sessionId] as const
  },
  evaluateurHistorique: {
    all: ["evaluateurHistorique"] as const,
    candidatures: (params?: unknown) => [...queryKeys.evaluateurHistorique.all, "candidatures", params] as const,
    universites: (params?: unknown) => [...queryKeys.evaluateurHistorique.all, "universites", params] as const,
    universiteCandidatures: (universiteId: number, params?: unknown) =>
      [...queryKeys.evaluateurHistorique.all, "universiteCandidatures", universiteId, params] as const,
    universiteStats: (candidatureId: number) =>
      [...queryKeys.evaluateurHistorique.all, "universiteStats", candidatureId] as const,
    universiteHistory: (candidatureId: number) =>
      [...queryKeys.evaluateurHistorique.all, "universiteHistory", candidatureId] as const,
    stats: () => [...queryKeys.evaluateurHistorique.all, "stats"] as const
  },
  responsableHistorique: {
    all: ["responsableHistorique"] as const,
    candidatures: (params?: unknown) => [...queryKeys.responsableHistorique.all, "candidatures", params] as const,
    universites: (params?: unknown) => [...queryKeys.responsableHistorique.all, "universites", params] as const,
    universiteCandidatures: (universiteId: number, params?: unknown) =>
      [...queryKeys.responsableHistorique.all, "universiteCandidatures", universiteId, params] as const,
    stats: () => [...queryKeys.responsableHistorique.all, "stats"] as const
  },
  responsableActivities: {
    all: ["responsableActivities"] as const,
    list: (params?: unknown) => [...queryKeys.responsableActivities.all, "list", params] as const,
  },
  evaluateurActivities: {
    all: ["evaluateurActivities"] as const,
    list: (params?: unknown) => [...queryKeys.evaluateurActivities.all, "list", params] as const,
  },
  responsableStats: {
    all: ["responsableStats"] as const,
    dashboard: (params?: unknown) => [...queryKeys.responsableStats.all, "dashboard", params] as const,
    detailed: (params?: unknown) => [...queryKeys.responsableStats.all, "detailed", params] as const
  },
  evaluateurStats: {
    all: ["evaluateurStats"] as const,
    dashboard: (params?: unknown) => [...queryKeys.evaluateurStats.all, "dashboard", params] as const
  }
} as const
