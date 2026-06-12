import Link from "next/link"
import { Clock, Calendar, AlertCircle, MoreVertical } from "lucide-react"

import { cn } from "@/lib/utils"
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card"
import { Badge } from "@/components/ui/badge"
import { Button } from "@/components/ui/button"
import { Progress } from "@/components/ui/progress"

type SessionStatus = "processing" | "open" | "closing"

interface Session {
  id: string
  name: string
  year: string
  deadline: string
  detailsHref: string
  status: SessionStatus
  progress: number
  isUrgent?: boolean
}

interface SessionsTableProps {
  sessions?: Session[]
}

const statusConfig: Record<SessionStatus, { label: string; variant: "success" | "info" | "warning" }> = {
  processing: { label: "En cours", variant: "warning" },
  open: { label: "À venir", variant: "info" },
  closing: { label: "Terminée", variant: "success" }
}

export function SessionsTable({ sessions }: SessionsTableProps) {
  return (
    <Card className="flex flex-col overflow-hidden">
      <CardHeader className="border-border flex-row items-center justify-between border-b pb-5">
        <CardTitle className="text-lg">Sessions actives</CardTitle>
        <Link href="/responsable/sessions" className="text-primary text-sm font-medium hover:underline">
          Voir tout
        </Link>
      </CardHeader>
      <CardContent className="p-0">
        <div className="overflow-x-auto">
          <table className="w-full border-collapse text-left">
            <thead>
              <tr className="border-border bg-secondary border-b">
                <th className="text-muted-foreground p-4 text-xs font-semibold tracking-wider uppercase">
                  Nom de la session
                </th>
                <th className="text-muted-foreground p-4 text-xs font-semibold tracking-wider uppercase">Échéance</th>
                <th className="text-muted-foreground p-4 text-xs font-semibold tracking-wider uppercase">Statut</th>
                <th className="text-muted-foreground w-1/4 p-4 text-xs font-semibold tracking-wider uppercase">
                  Progression
                </th>
              </tr>
            </thead>
            <tbody className="divide-border divide-y">
              {sessions?.map((session) => {
                const config = statusConfig[session.status]
                return (
                  <tr key={session.id} className="group hover:bg-secondary cursor-pointer transition-colors">
                    <td className="p-4">
                      <Link href={session.detailsHref} className="flex flex-col">
                        <span className="text-foreground hover:text-primary text-sm font-medium">{session.name}</span>
                        <span className="text-muted-foreground text-xs">{session.year}</span>
                      </Link>
                    </td>
                    <td className="p-4">
                      <div
                        className={cn(
                          "flex items-center gap-2",
                          session.isUrgent && session.status === "closing"
                            ? "text-red-600 dark:text-red-400"
                            : session.isUrgent
                              ? "text-orange-600 dark:text-orange-400"
                              : "text-foreground"
                        )}
                      >
                        {session.isUrgent && session.status === "closing" ? (
                          <AlertCircle className="h-4 w-4" />
                        ) : session.isUrgent ? (
                          <Clock className="h-4 w-4" />
                        ) : (
                          <Calendar className="text-muted-foreground h-4 w-4" />
                        )}
                        <span
                          className={cn(
                            "text-sm font-medium",
                            session.status === "closing" && "text-muted-foreground line-through"
                          )}
                        >
                          {session.deadline}
                        </span>
                      </div>
                    </td>
                    <td className="p-4">
                      <Badge variant={config.variant}>{config.label}</Badge>
                    </td>
                    <td className="p-4">
                      <div className="flex flex-col gap-1">
                        <span className="text-muted-foreground text-xs">{session.progress}%</span>
                        <Progress value={session.progress} className="h-2" />
                      </div>
                    </td>
                  </tr>
                )
              })}
            </tbody>
          </table>
        </div>
      </CardContent>
    </Card>
  )
}
