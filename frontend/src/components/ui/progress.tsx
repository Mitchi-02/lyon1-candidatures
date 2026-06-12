import * as React from "react"

import { cn } from "@/lib/utils"

interface ProgressProps extends React.HTMLAttributes<HTMLDivElement> {
  value?: number
  variant?: "default" | "primary" | "success" | "warning" | "danger" | "purple" | "orange"
  indicatorClassName?: string
}

const Progress = React.forwardRef<HTMLDivElement, ProgressProps>(
  ({ className, value = 0, variant = "primary", indicatorClassName, ...props }, ref) => {
    const variantClasses = {
      default: "bg-foreground",
      primary: "bg-primary",
      success: "bg-green-500",
      warning: "bg-amber-500",
      danger: "bg-red-500",
      purple: "bg-purple-600",
      orange: "bg-orange-500",
    }

    return (
      <div
        ref={ref}
        className={cn(
          "h-2 w-full overflow-hidden rounded-full bg-secondary",
          className
        )}
        {...props}
      >
        <div
          className={cn(
            "h-full rounded-full transition-all duration-300",
            indicatorClassName || variantClasses[variant]
          )}
          style={{ width: `${Math.min(100, Math.max(0, value))}%` }}
        />
      </div>
    )
  }
)
Progress.displayName = "Progress"

export { Progress }
