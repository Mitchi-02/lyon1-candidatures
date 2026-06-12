import { type ReactNode } from "react"
import { Skeleton } from "@/components/ui/skeleton"
import { Card, CardContent, CardHeader } from "@/components/ui/card"

interface TableLoadingProps {
  title?: string
  description?: string
  children?: ReactNode
}

export function TableLoading({ title, description, children }: TableLoadingProps) {
  return (
    <div className="space-y-6">
      <div className="flex items-center justify-between">
        <div>
          {title ? (
            <h2 className="text-text-main dark:text-text-main-dark text-2xl font-bold">{title}</h2>
          ) : (
            <Skeleton className="mb-2 h-8 w-48" />
          )}
          {description ? (
            <p className="text-text-sub dark:text-text-sub-dark">{description}</p>
          ) : (
            <Skeleton className="h-4 w-64" />
          )}
        </div>
        <Skeleton className="h-10 w-24" />
      </div>
      {children}
      <Card className="bg-surface-light dark:bg-surface-dark border-border-light dark:border-border-dark">
        <CardHeader>
          <Skeleton className="mb-2 h-6 w-20" />
          <Skeleton className="h-4 w-32" />
        </CardHeader>
        <CardContent>
          <div className="divide-border-light dark:divide-border-dark space-y-4 divide-y">
            {[...Array(5)].map((_, i) => (
              <div key={i} className="flex items-center justify-between py-4">
                <Skeleton className="h-5 w-32" />
                <div className="flex gap-2">
                  <Skeleton className="h-8 w-20" />
                  <Skeleton className="h-8 w-20" />
                </div>
              </div>
            ))}
          </div>
        </CardContent>
      </Card>
    </div>
  )
}
