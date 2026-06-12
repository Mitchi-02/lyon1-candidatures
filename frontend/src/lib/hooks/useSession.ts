"use client"

import { useState, useEffect } from "react"

import { clearSession, getClientSession, setSession } from "../utils"
import { AppSession } from "../types"

export function useSession() {
  const [session, setSessionState] = useState<AppSession | undefined | null>(undefined)

  useEffect(() => {
    setSessionState(getClientSession())

    const handleStorageChange = () => {
      setSessionState(getClientSession())
    }

    window.addEventListener("storage", handleStorageChange)
    return () => window.removeEventListener("storage", handleStorageChange)
  }, [])

  const updateSession = (session: AppSession) => {
    setSession(session)
    setSessionState(session)
    window.dispatchEvent(new Event("storage"))
  }

  const logout = () => {
    clearSession()
    setSessionState(null)
    window.dispatchEvent(new Event("storage"))
  }

  return {
    user: session === undefined ? undefined : session?.user || null,
    updateSession,
    logout,
    isResponsable: session?.user.role.nom === "responsable",
    isEvaluateur: session?.user.role.nom === "evaluateur",
    isAdmin: session?.user.role.nom === "admin"
  }
}
