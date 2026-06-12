import * as React from "react"
import { LucideIcon } from "lucide-react"

import { cn } from "@/lib/utils"
import { Card } from "@/components/ui/card"
import { Badge } from "@/components/ui/badge"
import { Progress } from "@/components/ui/progress"

interface StatsCardProps {
  title: string
  value: React.ReactNode
  subtitle?: string
  icon: LucideIcon
  iconColor?: string
  iconBgColor?: string
  badge?: {
    label: string
    variant?: "success" | "warning" | "danger" | "info"
  }
  progress?: {
    value: number
    label?: string
  }
  variant?: "default" | "alert"
}

export function StatsCard({
  title,
  value,
  subtitle,
  icon: Icon,
  iconColor = "text-primary",
  iconBgColor = "bg-primary/10",
  badge,
  progress,
  variant = "default",
}: StatsCardProps) {
  return (
    <Card
      className={cn(
        "relative flex flex-col justify-between overflow-hidden p-5",
        variant === "alert" && "border-red-200 dark:border-red-900/50"
      )}
    >
      {variant === "alert" && (
        <div className="pointer-events-none absolute -mr-10 -mt-10 right-0 top-0 rounded-full bg-red-500/5 p-20 blur-3xl" />
      )}
      <div className="relative z-10 mb-4 flex items-start justify-between">
        <div className={cn("rounded-lg p-2", iconBgColor)}>
          <Icon className={cn("h-5 w-5", iconColor)} />
        </div>
        {badge && (
          <Badge variant={badge.variant || "success"}>{badge.label}</Badge>
        )}
        {variant === "alert" && (
          <span className="text-xs font-bold uppercase tracking-wide text-red-600 dark:text-red-400">
            Action Needed
          </span>
        )}
      </div>
      <div className="relative z-10">
        <p className="text-sm font-medium text-muted-foreground">{title}</p>
        <h3 className="mt-1 text-3xl font-bold text-foreground">{value}</h3>
        {subtitle && (
          <p className="mt-1 text-xs text-muted-foreground">{subtitle}</p>
        )}
        {progress && (
          <div className="mt-3">
            {progress.label && (
              <span className="text-sm text-muted-foreground">
                {progress.label}
              </span>
            )}
            <Progress value={progress.value} variant="purple" className="mt-1 h-1.5" />
          </div>
        )}
      </div>
    </Card>
  )
}
