"use client"

import { ThumbsUp, ThumbsDown, Check, HelpCircle } from "lucide-react"
import { cn } from "@/lib/utils"
import type { Categorie } from "@/api/types"

interface CategorieBadgeProps {
  categorie: Categorie
  className?: string
}

// Map category name to display config
function getCategorieConfig(nom: string) {
  const normalized = nom.toLowerCase()

  if (normalized === "oui++" || normalized === "oui plus plus") {
    return {
      label: "OUI++",
      icon: ThumbsUp,
      bgColor: "bg-green-100 dark:bg-green-900/30",
      textColor: "text-green-700 dark:text-green-400",
      borderColor: "border-green-200 dark:border-green-800",
      dotColor: "bg-green-500"
    }
  }
  if (normalized === "oui") {
    return {
      label: "OUI",
      icon: Check,
      bgColor: "bg-emerald-100 dark:bg-emerald-900/30",
      textColor: "text-emerald-700 dark:text-emerald-400",
      borderColor: "border-emerald-200 dark:border-emerald-800",
      dotColor: "bg-emerald-500"
    }
  }
  if (normalized === "peut-être" || normalized === "peut-etre" || normalized === "peut etre") {
    return {
      label: "PEUT-ÊTRE",
      icon: HelpCircle,
      bgColor: "bg-amber-100 dark:bg-amber-900/30",
      textColor: "text-amber-700 dark:text-amber-400",
      borderColor: "border-amber-200 dark:border-amber-800",
      dotColor: "bg-amber-500"
    }
  }
  if (normalized === "non") {
    return {
      label: "NON",
      icon: ThumbsDown,
      bgColor: "bg-red-100 dark:bg-red-900/30",
      textColor: "text-red-700 dark:text-red-400",
      borderColor: "border-red-200 dark:border-red-800",
      dotColor: "bg-red-500"
    }
  }

  // Default fallback
  return {
    label: nom.toUpperCase(),
    icon: HelpCircle,
    bgColor: "bg-gray-100 dark:bg-gray-900/30",
    textColor: "text-gray-700 dark:text-gray-400",
    borderColor: "border-gray-200 dark:border-gray-800",
    dotColor: "bg-gray-500"
  }
}

export { getCategorieConfig }

export function CategorieBadge({ categorie, className }: CategorieBadgeProps) {
  const config = getCategorieConfig(categorie.nom)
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
