"use client"

import { cn } from "@/lib/utils"

export type HistoriqueTab = "candidatures" | "universites"

interface HistoriqueTabToggleProps {
  value: HistoriqueTab
  onChange: (value: HistoriqueTab) => void
}

export function HistoriqueTabToggle({ value, onChange }: HistoriqueTabToggleProps) {
  return (
    <div className="flex h-12 w-full items-center justify-center rounded-lg bg-secondary p-1">
      <label
        className={cn(
          "flex h-full flex-1 cursor-pointer items-center justify-center rounded-md px-2 text-sm font-bold transition-all",
          value === "candidatures"
            ? "bg-card text-primary shadow-sm"
            : "text-muted-foreground hover:text-foreground"
        )}
      >
        <span className="truncate">Candidatures traitées</span>
        <input
          type="radio"
          name="historique_tab"
          value="candidatures"
          checked={value === "candidatures"}
          onChange={() => onChange("candidatures")}
          className="invisible absolute w-0"
        />
      </label>
      <label
        className={cn(
          "flex h-full flex-1 cursor-pointer items-center justify-center rounded-md px-2 text-sm font-bold transition-all",
          value === "universites"
            ? "bg-card text-primary shadow-sm"
            : "text-muted-foreground hover:text-foreground"
        )}
      >
        <span className="truncate">Données historiques</span>
        <input
          type="radio"
          name="historique_tab"
          value="universites"
          checked={value === "universites"}
          onChange={() => onChange("universites")}
          className="invisible absolute w-0"
        />
      </label>
    </div>
  )
}
