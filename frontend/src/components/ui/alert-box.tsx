import { type ReactNode } from "react"
import { AlertTriangle, Info, CheckCircle, XCircle } from "lucide-react"
import { cn } from "@/lib/utils"

type AlertVariant = "warning" | "info" | "success" | "error"

interface AlertBoxProps {
  variant: AlertVariant
  title: string
  children: ReactNode
  className?: string
}

const variantStyles: Record<AlertVariant, { container: string; icon: string; title: string; text: string }> = {
  warning: {
    container: "bg-amber-50 border-amber-200 dark:bg-amber-900/10 dark:border-amber-900/30",
    icon: "text-amber-600 dark:text-amber-500",
    title: "text-amber-800 dark:text-amber-500",
    text: "text-amber-700 dark:text-amber-400",
  },
  info: {
    container: "bg-blue-50 border-blue-200 dark:bg-blue-900/10 dark:border-blue-900/30",
    icon: "text-blue-600 dark:text-blue-500",
    title: "text-blue-800 dark:text-blue-500",
    text: "text-blue-700 dark:text-blue-400",
  },
  success: {
    container: "bg-green-50 border-green-200 dark:bg-green-900/10 dark:border-green-900/30",
    icon: "text-green-600 dark:text-green-500",
    title: "text-green-800 dark:text-green-500",
    text: "text-green-700 dark:text-green-400",
  },
  error: {
    container: "bg-red-50 border-red-200 dark:bg-red-900/10 dark:border-red-900/30",
    icon: "text-red-600 dark:text-red-500",
    title: "text-red-800 dark:text-red-500",
    text: "text-red-700 dark:text-red-400",
  },
}

const variantIcons: Record<AlertVariant, typeof AlertTriangle> = {
  warning: AlertTriangle,
  info: Info,
  success: CheckCircle,
  error: XCircle,
}

export function AlertBox({ variant, title, children, className }: AlertBoxProps) {
  const styles = variantStyles[variant]
  const Icon = variantIcons[variant]

  return (
    <div
      className={cn(
        "flex gap-3 rounded-lg border p-4",
        styles.container,
        className
      )}
    >
      <Icon className={cn("h-5 w-5 shrink-0", styles.icon)} />
      <div>
        <h4 className={cn("text-sm font-bold", styles.title)}>{title}</h4>
        <p className={cn("mt-1 text-xs", styles.text)}>{children}</p>
      </div>
    </div>
  )
}
