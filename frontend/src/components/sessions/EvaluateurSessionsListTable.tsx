"use client"

import Link from "next/link"
import { AlertTriangle } from "lucide-react"
import { cn } from "@/lib/utils"
import { Badge } from "@/components/ui/badge"

export type SessionType = "eef" | "ecandidats"

export interface Session {
  id: string
  name: string
  subtitle?: string
  type: SessionType
  startDate: string
  deadline: string
  isDeadlineUrgent?: boolean
  isDeadlinePassed?: boolean
  candidaturesCount?: number
}

interface EvaluateurSessionsListTableProps {
  sessions: Session[]
}

const typeConfig: Record<SessionType, { label: string; variant: "info" | "purple" }> = {
  eef: { label: "EEF", variant: "info" },
  ecandidats: { label: "eCandidats", variant: "purple" }
}

export function EvaluateurSessionsListTable({ sessions }: EvaluateurSessionsListTableProps) {
  return (
    <div className="overflow-x-auto">
      <table className="w-full border-collapse text-left">
        <thead>
          <tr className="border-border bg-secondary border-b">
            <th className="text-muted-foreground w-[35%] px-6 py-4 text-xs font-bold tracking-wider uppercase">
              Nom de la session
            </th>
            <th className="text-muted-foreground w-[15%] px-6 py-4 text-xs font-bold tracking-wider uppercase">Type</th>
            <th className="text-muted-foreground w-[18%] px-6 py-4 text-xs font-bold tracking-wider uppercase">
              Date de début
            </th>
            <th className="text-muted-foreground w-[18%] px-6 py-4 text-xs font-bold tracking-wider uppercase">
              Date limite
            </th>
            <th className="text-muted-foreground w-[14%] px-6 py-4 text-right text-xs font-bold tracking-wider uppercase">
              Candidatures
            </th>
          </tr>
        </thead>
        <tbody className="divide-border divide-y">
          {sessions.map((session) => {
            const config = typeConfig[session.type]
            return (
              <tr key={session.id} className="group hover:bg-secondary/50 transition-colors">
                <td className="px-6 py-4">
                  <Link href={`/evaluateur/candidatures/session?sessionId=${session.id}`} className="flex flex-col">
                    <span className="text-foreground hover:text-primary text-sm font-semibold">{session.name}</span>
                    {session.subtitle && <span className="text-muted-foreground text-xs">{session.subtitle}</span>}
                  </Link>
                </td>
                <td className="px-6 py-4">
                  <Badge variant={config.variant} className="border">
                    {config.label}
                  </Badge>
                </td>
                <td className="text-muted-foreground px-6 py-4 text-sm">{session.startDate}</td>
                <td className="px-6 py-4">
                  <span
                    className={cn(
                      "flex items-center gap-1 text-sm font-medium",
                      session.isDeadlinePassed
                        ? "text-muted-foreground line-through"
                        : session.isDeadlineUrgent
                          ? "text-orange-600 dark:text-orange-400"
                          : "text-muted-foreground"
                    )}
                  >
                    {session.isDeadlineUrgent && !session.isDeadlinePassed && <AlertTriangle className="h-4 w-4" />}
                    {session.deadline}
                  </span>
                </td>
                <td className="px-6 py-4 text-right">
                  <Link href={`/evaluateur/candidatures/session?sessionId=${session.id}`}>
                    <Badge variant="outline" className="hover:bg-primary/10 cursor-pointer">
                      {session.candidaturesCount ?? 0}
                    </Badge>
                  </Link>
                </td>
              </tr>
            )
          })}
        </tbody>
      </table>
    </div>
  )
}
