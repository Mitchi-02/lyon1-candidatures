"use client"

import Link from "next/link"
import { useRouter } from "next/navigation"
import { type ReactNode } from "react"
import { ArrowLeft, ChevronRight } from "lucide-react"
import { Button } from "@/components/ui/button"

interface BreadcrumbItem {
  label: string
  href?: string
}

interface PageHeaderProps {
  breadcrumbs: BreadcrumbItem[]
  title: string
  description?: string
  actions?: ReactNode
  showBackButton?: boolean
}

export function PageHeader({ breadcrumbs, title, description, actions, showBackButton = true }: PageHeaderProps) {
  const router = useRouter()

  // Find the last breadcrumb with a href for the back button
  const backHref = [...breadcrumbs].reverse().find((item) => item.href)?.href

  const handleBack = () => {
    if (backHref) {
      router.push(backHref)
    } else {
      router.back()
    }
  }

  return (
    <div className="border-border bg-background/90 sticky top-0 z-20 border-b px-6 py-4 backdrop-blur-md">
      <div className="mx-auto flex w-full max-w-400 flex-col gap-3">
        {/* Back button */}
        {showBackButton && breadcrumbs.length > 1 && (
          <div>
            <Button
              variant="secondary"
              size="sm"
              onClick={handleBack}
              className="h-8 gap-1.5 px-3"
            >
              <ArrowLeft className="h-4 w-4" />
              <span className="text-sm font-medium">Retour</span>
            </Button>
          </div>
        )}
        {/* Breadcrumb */}
        <nav className="flex items-center gap-1.5">
          {breadcrumbs.map((item, index) => (
            <div key={index} className="flex items-center gap-1.5">
              {index > 0 && <ChevronRight className="h-3.5 w-3.5 text-muted-foreground/60" />}
              {item.href ? (
                <Link
                  href={item.href}
                  className="text-muted-foreground hover:text-primary hover:underline underline-offset-4 text-sm font-medium transition-colors"
                >
                  {item.label}
                </Link>
              ) : (
                <span className="text-foreground text-sm font-semibold">{item.label}</span>
              )}
            </div>
          ))}
        </nav>
        {/* Title and Actions */}
        <div className="flex flex-wrap items-end justify-between gap-4">
          <div className="flex flex-col gap-1">
            <h2 className="text-foreground text-3xl leading-tight font-black tracking-[-0.033em]">{title}</h2>
            {description && <p className="text-muted-foreground max-w-2xl text-sm font-normal">{description}</p>}
          </div>
          {actions && <div className="flex gap-3">{actions}</div>}
        </div>
      </div>
    </div>
  )
}
