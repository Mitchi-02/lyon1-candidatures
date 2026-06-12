"use client"

import { CheckCircle, XCircle, HelpCircle } from "lucide-react"
import { cn } from "@/lib/utils"
import type { Evaluation } from "@/api/types"

interface FinalDecisionBadgeProps {
  evaluation: Evaluation | null | undefined
  className?: string
}

// Map evaluation name to display config
function getDecisionConfig(nom: string) {
  const normalized = nom.toLowerCase()

  if (normalized === "accepté" || normalized === "accepte" || normalized === "admis") {
    return {
      label: "ADMIS",
      icon: CheckCircle,
      bgColor: "bg-green-100 dark:bg-green-900/30",
      textColor: "text-green-700 dark:text-green-400",
      borderColor: "border-green-200 dark:border-green-800"
    }
  }
  if (normalized === "refusé" || normalized === "refuse" || normalized === "rejeté" || normalized === "rejete") {
    return {
      label: "REFUSÉ",
      icon: XCircle,
      bgColor: "bg-red-100 dark:bg-red-900/30",
      textColor: "text-red-700 dark:text-red-400",
      borderColor: "border-red-200 dark:border-red-800"
    }
  }

  // Default fallback
  return {
    label: nom.toUpperCase(),
    icon: HelpCircle,
    bgColor: "bg-gray-100 dark:bg-gray-900/30",
    textColor: "text-gray-700 dark:text-gray-400",
    borderColor: "border-gray-200 dark:border-gray-800"
  }
}

export { getDecisionConfig }

export function FinalDecisionBadge({ evaluation, className }: FinalDecisionBadgeProps) {
  if (!evaluation) return null

  const config = getDecisionConfig(evaluation.nom)
  const Icon = config.icon

  return (
    <span
      className={cn(
        "inline-flex items-center gap-1.5 rounded-full border px-3 py-1 text-xs font-bold",
        config.bgColor,
        config.textColor,
        config.borderColor,
        className
      )}
    >
      <Icon className="h-3.5 w-3.5" />
      {config.label}
    </span>
  )
}
