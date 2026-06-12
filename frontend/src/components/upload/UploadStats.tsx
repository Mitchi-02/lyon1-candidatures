"use client"

import { Users, CheckCircle, AlertTriangle, TrendingUp } from "lucide-react"
import { cn } from "@/lib/utils"
import { Card } from "@/components/ui/card"

interface UploadStatsProps {
  totalCandidates: number
  filesProcessed: number
  missingDossiers: number
  percentageChange?: number
}

export function UploadStats({
  totalCandidates,
  filesProcessed,
  missingDossiers,
  percentageChange = 0,
}: UploadStatsProps) {
  return (
    <div className="grid grid-cols-2 gap-4">
      {/* Total Candidates - Featured Card */}
      <Card className="col-span-2 relative overflow-hidden bg-gradient-to-br from-primary to-blue-600 p-6 text-white shadow-lg shadow-primary/20">
        <div className="absolute right-0 top-0 p-4 opacity-10">
          <Users className="h-28 w-28" />
        </div>
        <p className="mb-1 text-sm font-medium text-blue-100">
          Total des candidats chargés
        </p>
        <h3 className="mb-2 text-5xl font-black tracking-tight">
          {totalCandidates.toLocaleString()}
        </h3>
        {percentageChange !== 0 && (
          <div className="flex w-fit items-center gap-2 rounded bg-white/20 px-2 py-1 text-xs text-blue-100">
            <TrendingUp className="h-3 w-3" />
            <span>
              {percentageChange > 0 ? "+" : ""}
              {percentageChange}% depuis la dernière session
            </span>
          </div>
        )}
      </Card>

      {/* Files Processed */}
      <Card className="p-5">
        <div className="mb-2 flex items-start justify-between">
          <div className="flex h-8 w-8 items-center justify-center rounded bg-green-100 text-green-600 dark:bg-green-900/30 dark:text-green-400">
            <CheckCircle className="h-5 w-5" />
          </div>
        </div>
        <h4 className="text-2xl font-bold text-foreground">
          {filesProcessed.toLocaleString()}
        </h4>
        <p className="mt-1 text-xs text-muted-foreground">Fichiers traités</p>
      </Card>

      {/* Missing Dossiers */}
      <Card
        className={cn(
          "p-5",
          missingDossiers > 0 && "border-red-200 dark:border-red-900/50"
        )}
      >
        <div className="mb-2 flex items-start justify-between">
          <div className="flex h-8 w-8 items-center justify-center rounded bg-red-100 text-red-600 dark:bg-red-900/30 dark:text-red-400">
            <AlertTriangle className="h-5 w-5" />
          </div>
        </div>
        <h4
          className={cn(
            "text-2xl font-bold",
            missingDossiers > 0
              ? "text-red-600 dark:text-red-400"
              : "text-foreground"
          )}
        >
          {missingDossiers}
        </h4>
        <p className="mt-1 text-xs text-muted-foreground">Dossiers manquants</p>
      </Card>
    </div>
  )
}
