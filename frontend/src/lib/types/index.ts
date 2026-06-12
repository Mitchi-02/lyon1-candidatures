import { User } from "@/api"

export interface AppSession {
  token: string
  user: User
}

export type ModalMode = "create" | "edit"
