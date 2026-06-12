"use client"

import { X, CheckCircle, XCircle, Users } from "lucide-react"
import { Button } from "@/components/ui/button"
import { getCategorieConfig } from "./CategorieBadge"
import type { Categorie } from "@/api/types"

interface BatchActionBarProps {
  selectionCount: number
  onAdmit: () => void
  onReject: () => void
  onClearSelection: () => void
  onSelectByCategorie: (categorieId: number) => void
  categorieCounts: Record<number, number>
  categories: Categorie[]
  isVisible: boolean
}

export function BatchActionBar({
  selectionCount,
  onAdmit,
  onReject,
  onClearSelection,
  onSelectByCategorie,
  categorieCounts,
  categories,
  isVisible
}: BatchActionBarProps) {
  if (!isVisible) return null

  return (
    <div className="border-border bg-card fixed right-0 bottom-0 left-0 z-50 border-t shadow-lg">
      <div className="mx-auto flex max-w-400 flex-col gap-4 px-6 py-4 sm:flex-row sm:items-center sm:justify-between">
        <div className="flex flex-wrap items-center gap-4">
          <div className="flex items-center gap-2">
            <Users className="text-primary h-5 w-5" />
            <span className="text-foreground text-sm font-bold">
              {selectionCount} candidat{selectionCount > 1 ? "s" : ""} selectionne
              {selectionCount > 1 ? "s" : ""}
            </span>
          </div>
          <Button variant="ghost" size="sm" onClick={onClearSelection} className="text-muted-foreground">
            <X className="mr-1 h-4 w-4" />
            Effacer
          </Button>

          <div className="bg-border mx-2 hidden h-6 w-px sm:block" />

          {/* Quick select by category */}
          <div className="hidden items-center gap-2 lg:flex">
            <span className="text-muted-foreground text-xs">Selectionner par catégorie:</span>
            {categories.map((cat) => {
              const config = getCategorieConfig(cat.nom)
              const count = categorieCounts[cat.id] || 0
              return (
                <Button
                  key={cat.id}
                  variant="outline"
                  size="sm"
                  className="h-7 text-xs"
                  onClick={() => onSelectByCategorie(cat.id)}
                  disabled={count === 0}
                >
                  {config.label}
                  <span className="text-muted-foreground ml-1">({count})</span>
                </Button>
              )
            })}
          </div>
        </div>

        <div className="flex items-center gap-3">
          <Button variant="destructive" size="sm" onClick={onReject} className="gap-2">
            <XCircle className="h-4 w-4" />
            Refuser ({selectionCount})
          </Button>
          <Button size="sm" onClick={onAdmit} className="gap-2 bg-green-600 hover:bg-green-700">
            <CheckCircle className="h-4 w-4" />
            Admettre ({selectionCount})
          </Button>
        </div>
      </div>
    </div>
  )
}
