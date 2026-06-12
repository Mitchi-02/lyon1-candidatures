import * as React from "react"

import { cn } from "@/lib/utils"

interface AvatarProps extends React.HTMLAttributes<HTMLDivElement> {
  src?: string
  alt?: string
  fallback?: string
  size?: "sm" | "md" | "lg"
}

const Avatar = React.forwardRef<HTMLDivElement, AvatarProps>(
  ({ className, src, alt, fallback, size = "md", ...props }, ref) => {
    const sizeClasses = {
      sm: "h-6 w-6 text-[10px]",
      md: "h-8 w-8 text-xs",
      lg: "h-10 w-10 text-sm",
    }

    if (src) {
      return (
        <div
          ref={ref}
          className={cn(
            "relative overflow-hidden rounded-full",
            sizeClasses[size],
            className
          )}
          {...props}
        >
          <img
            src={src}
            alt={alt || "Avatar"}
            className="h-full w-full object-cover"
          />
        </div>
      )
    }

    return (
      <div
        ref={ref}
        className={cn(
          "flex items-center justify-center rounded-full bg-primary/20 font-bold text-primary",
          sizeClasses[size],
          className
        )}
        {...props}
      >
        {fallback}
      </div>
    )
  }
)
Avatar.displayName = "Avatar"

export { Avatar }
