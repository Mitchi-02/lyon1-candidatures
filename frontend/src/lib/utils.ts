import { clsx, type ClassValue } from "clsx"
import { twMerge } from "tailwind-merge"
import { DateTime } from "luxon"
import { SESSION_KEY } from "./constants"
import { AppSession } from "./types"

export function cn(...inputs: ClassValue[]) {
  return twMerge(clsx(inputs))
}

export function getClientSession(): AppSession | null {
  if (typeof window === "undefined") return null
  const stored = localStorage.getItem(SESSION_KEY)
  if (!stored) return null
  try {
    return JSON.parse(stored)
  } catch {
    return null
  }
}

export function getServerSession(): AppSession | null {
  return null
}

export function setSession(session: AppSession): void {
  localStorage.setItem(SESSION_KEY, JSON.stringify(session))
}

export function clearSession(): void {
  localStorage.removeItem(SESSION_KEY)
}

export function formatDateTime(date: string | Date | null | undefined): string {
  if (!date) return "N/A"
  const dt = DateTime.fromISO(typeof date === "string" ? date : date.toISOString())
  return dt.toFormat("dd/MM/yyyy HH:mm")
}

export function formatRelativeTime(date: string | Date | null | undefined): string {
  if (!date) return "N/A"
  const dt = DateTime.fromISO(typeof date === "string" ? date : date.toISOString())
  return dt.toRelative() || "N/A"
}
