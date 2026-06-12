"use client"

import { Badge } from "@/components/ui/badge"
import { statutCandidatureConfig, type DonneesCandidature } from "./types"

interface CandidateHeaderProps {
  candidature: DonneesCandidature
  // Optional: provide status list and change handler to render an editable select
  statuses?: Array<{ id: number; nom: string }>
  currentStatutId?: number | null
  onStatusChange?: (statutId: number | null) => void
}

export function CandidateHeader({ candidature, statuses, currentStatutId, onStatusChange }: CandidateHeaderProps) {
  const statut = statutCandidatureConfig[candidature.statut]
  const nomComplet = `${candidature.prenom} ${candidature.nom}`

  return (
    <div className="border-border bg-card flex-none border-b p-5 shadow-sm">
      <div className="flex items-start justify-between gap-4">
        <div className="flex min-w-0 gap-4">
          <div className="flex min-w-0 flex-col justify-center">
            <h1 className="text-foreground truncate text-2xl font-bold tracking-tight">{nomComplet}</h1>
            <div className="mt-1 flex flex-wrap items-center gap-3">
              <span className="text-muted-foreground text-sm">Réf. {candidature.reference}</span>
              {statuses && onStatusChange ? (
                <select
                  value={currentStatutId ?? ""}
                  onChange={(e) => {
                    const v = e.target.value === "" ? null : Number(e.target.value)
                    onStatusChange(v)
                  }}
                  className="ml-2 rounded-md border px-2 py-1 text-sm"
                >
                  <option value="">Sélectionner le statut</option>
                  {statuses.map((s) => (
                    <option key={s.id} value={s.id}>
                      {statutCandidatureConfig[s.nom as keyof typeof statutCandidatureConfig]?.label ?? s.nom}
                    </option>
                  ))}
                </select>
              ) : (
                <Badge variant={statut.variant}>{statut.label}</Badge>
              )}
            </div>
          </div>
        </div>
        <div className="hidden shrink-0 text-right sm:block">
          <p className="text-muted-foreground text-sm">Date de dépôt</p>
          <p className="text-foreground text-sm font-medium">{candidature.dateDepot}</p>
        </div>
      </div>
    </div>
  )
}
