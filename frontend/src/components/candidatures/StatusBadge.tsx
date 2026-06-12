"use client"

import { CandidatureStatut } from "@/api"
import { cn } from "@/lib/utils"

interface StatusBadgeProps {
  status: CandidatureStatut
  className?: string
}

const statusConfig: Record<
  string,
  { label: string; dotColor: string; bgColor: string; textColor: string; borderColor: string }
> = {
  en_attente: {
    label: "En attente",
    dotColor: "bg-gray-400",
    bgColor: "bg-gray-100 dark:bg-gray-800",
    textColor: "text-gray-700 dark:text-gray-300",
    borderColor: "border-gray-200 dark:border-gray-700"
  },
  en_cours: {
    label: "En cours",
    dotColor: "bg-blue-500",
    bgColor: "bg-blue-50 dark:bg-blue-900/30",
    textColor: "text-blue-700 dark:text-blue-300",
    borderColor: "border-blue-100 dark:border-blue-800"
  },
  categorisee: {
    label: "Catégorisée",
    dotColor: "bg-purple-500",
    bgColor: "bg-purple-50 dark:bg-purple-900/30",
    textColor: "text-purple-700 dark:text-purple-300",
    borderColor: "border-purple-100 dark:border-purple-800"
  },
  evaluee: {
    label: "Évaluée",
    dotColor: "bg-green-500",
    bgColor: "bg-green-50 dark:bg-green-900/30",
    textColor: "text-green-700 dark:text-green-300",
    borderColor: "border-green-100 dark:border-green-800"
  }
}

export function StatusBadge({ status, className }: StatusBadgeProps) {
  console.log(status)
  const config = statusConfig[status.nom.toLowerCase()]

  return (
    <span
      className={cn(
        "inline-flex items-center gap-1.5 rounded-full border px-2.5 py-1 text-xs font-medium",
        config.bgColor,
        config.textColor,
        config.borderColor,
        className
      )}
    >
      <span className={cn("h-1.5 w-1.5 rounded-full", config.dotColor)} />
      {config.label}
    </span>
  )
}

export { statusConfig }
