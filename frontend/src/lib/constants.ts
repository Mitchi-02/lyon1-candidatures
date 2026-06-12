export const SERVER_URL = process.env.NEXT_PUBLIC_API_ROOT || "http://localhost:4000"

export const FRONT_URL = {
  development: process.env.NEXT_PUBLIC_FRONT_URL_DEV,
  production: process.env.NEXT_PUBLIC_FRONT_URL_PROD
}

export const SESSION_KEY = "auth_user"
export const APP_NAME = "Lyon 1"

// Pagination
export const ITEMS_PER_PAGE = {
  DEFAULT: 10,
  SESSIONS: 10,
  EVALUATEURS: 10
} as const

// Debounce delays (in milliseconds)
export const DEBOUNCE_DELAY = {
  SEARCH: 500,
  INPUT: 300
} as const

// Session Types
export const SESSION_TYPE_MAP = {
  eef: 1,
  ecandidats: 2
} as const

export const SESSION_TYPE_CONFIG = {
  eef: { label: "EEF", variant: "info" as const },
  ecandidats: { label: "eCandidats", variant: "purple" as const }
} as const

// Evaluator Colors
export const EVALUATOR_COLORS = ["blue", "emerald", "purple", "orange", "pink"] as const

export const EVALUATOR_COLOR_CLASSES: Record<string, string> = {
  blue: "bg-blue-100 text-blue-600 dark:bg-blue-900/30 dark:text-blue-300",
  emerald: "bg-emerald-100 text-emerald-600 dark:bg-emerald-900/30 dark:text-emerald-300",
  purple: "bg-purple-100 text-purple-600 dark:bg-purple-900/30 dark:text-purple-300",
  orange: "bg-orange-100 text-orange-600 dark:bg-orange-900/30 dark:text-orange-300",
  pink: "bg-pink-100 text-pink-600 dark:bg-pink-900/30 dark:text-pink-300"
} as const

// Session Status (Campus France)
export const SESSION_STATUS = {
  OUVERTE: "ouverte",
  EN_EVALUATION: "en_evaluation",
  CLOTUREE: "cloturee",
  TERMINEE: "terminee"
} as const

export type SessionStatus = (typeof SESSION_STATUS)[keyof typeof SESSION_STATUS]

export const SESSION_STATUS_CONFIG: Record<
  SessionStatus,
  { label: string; variant: "default" | "info" | "warning" | "success" | "destructive" }
> = {
  ouverte: { label: "Ouverte", variant: "info" },
  en_evaluation: { label: "En évaluation", variant: "warning" },
  cloturee: { label: "Clôturée", variant: "default" },
  terminee: { label: "Terminée", variant: "success" }
} as const

export const SESSION_STATUS_OPTIONS = [
  { value: SESSION_STATUS.OUVERTE, label: "Ouverte" },
  { value: SESSION_STATUS.EN_EVALUATION, label: "En évaluation" },
  { value: SESSION_STATUS.CLOTUREE, label: "Clôturée" },
  { value: SESSION_STATUS.TERMINEE, label: "Terminée" }
] as const

// Upload Configuration
export const UPLOAD_CONFIG = {
  CHUNK_SIZE: 5 * 1024 * 1024, // 5MB in bytes
  MAX_FILE_SIZE: 300 * 1024 * 1024 // 300MB in bytes
} as const
