"use client"

import Link from "next/link"
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card"
import { Badge } from "@/components/ui/badge"

export type BatchStatus = "completed" | "warning" | "error" | "processing"

export interface Batch {
  id: string
  date: string
  status: BatchStatus
  candidateCount: number
}

interface RecentBatchesProps {
  batches: Batch[]
}

const statusConfig: Record<BatchStatus, { label: string; variant: "success" | "warning" | "danger" | "info" }> = {
  completed: { label: "Terminé", variant: "success" },
  warning: { label: "Attention", variant: "warning" },
  error: { label: "Erreur", variant: "danger" },
  processing: { label: "En cours", variant: "info" },
}

export function RecentBatches({ batches }: RecentBatchesProps) {
  return (
    <Card>
      <CardHeader className="flex-row items-center justify-between pb-4">
        <CardTitle className="text-base">Lots récents</CardTitle>
        <Link
          href="#"
          className="text-sm font-medium text-primary hover:underline"
        >
          Voir tout
        </Link>
      </CardHeader>
      <CardContent className="p-0">
        <div className="overflow-x-auto">
          <table className="w-full text-left text-sm">
            <thead className="bg-secondary text-xs uppercase text-muted-foreground">
              <tr>
                <th className="rounded-l-lg px-4 py-3">ID du lot</th>
                <th className="px-4 py-3">Date</th>
                <th className="px-4 py-3">Statut</th>
                <th className="rounded-r-lg px-4 py-3 text-right">Candidats</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-border">
              {batches.map((batch) => {
                const config = statusConfig[batch.status]
                return (
                  <tr
                    key={batch.id}
                    className="transition-colors hover:bg-secondary/50"
                  >
                    <td className="px-4 py-3 font-medium text-foreground">
                      {batch.id}
                    </td>
                    <td className="px-4 py-3 text-muted-foreground">
                      {batch.date}
                    </td>
                    <td className="px-4 py-3">
                      <Badge variant={config.variant}>{config.label}</Badge>
                    </td>
                    <td className="px-4 py-3 text-right">
                      {batch.candidateCount}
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
