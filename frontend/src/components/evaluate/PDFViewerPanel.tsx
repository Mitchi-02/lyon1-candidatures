"use client"

import { useState } from "react"
import { FileText, Info, Building2 } from "lucide-react"
import { cn } from "@/lib/utils"
import type { StatistiquesUniversite, CandidatureUniversite } from "./types"

type OngletVisionneuse = "annotation" | "info"

interface PDFViewerPanelProps {
  documentUrl?: string
  universiteStats?: StatistiquesUniversite | null
  universiteHistory?: CandidatureUniversite[]
  sessionYear?: number
}

export function PDFViewerPanel({ documentUrl, universiteStats, universiteHistory, sessionYear }: PDFViewerPanelProps) {
  const [ongletActif, setOngletActif] = useState<OngletVisionneuse>("annotation")
  const [pdfLoaded, setPdfLoaded] = useState(false)

  return (
    <div className="border-border bg-secondary/30 flex h-full w-full flex-col border-r">
      {/* Onglets */}
      <div className="border-border bg-card flex-none border-b">
        <div className="flex gap-1 px-4">
          <BoutonOnglet
            actif={ongletActif === "annotation"}
            onClick={() => setOngletActif("annotation")}
            icon={<FileText className="h-4 w-4" />}
            label="Dossier PDF  "
          />
          <BoutonOnglet
            actif={ongletActif === "info"}
            onClick={() => setOngletActif("info")}
            icon={<Info className="h-4 w-4" />}
            label="Info. complémentaires"
          />
        </div>
      </div>

      {/* Contenu selon l'onglet */}
      {ongletActif === "annotation" ? (
        <>
          {/* Zone d'aperçu PDF */}
          <div className={cn("relative flex-1 overflow-auto", documentUrl ? "bg-[#525659]" : "bg-muted/40")}>
            {documentUrl ? (
              <>
                {!pdfLoaded && (
                  <div className="absolute inset-0 z-10 flex flex-col items-center justify-center gap-4">
                    <div className="border-primary h-10 w-10 animate-spin rounded-full border-4 border-t-transparent" />
                    <p className="text-sm text-white/70">Chargement du PDF…</p>
                  </div>
                )}
                <object
                  data={documentUrl}
                  type="application/pdf"
                  className={cn("h-full w-full", pdfLoaded ? "opacity-100" : "opacity-0")}
                  onLoad={() => setPdfLoaded(true)}
                >
                  <iframe
                    src={documentUrl}
                    className="h-full w-full border-0"
                    title="Dossier PDF"
                    onLoad={() => setPdfLoaded(true)}
                  />
                </object>
              </>
            ) : (
              <div className="flex h-full items-center justify-center p-8">
                <div className="text-center">
                  <div className="bg-muted mx-auto mb-4 flex h-20 w-20 items-center justify-center rounded-full">
                    <FileText className="text-muted-foreground h-10 w-10" />
                  </div>
                  <p className="text-muted-foreground text-sm font-medium">Aucun PDF disponible</p>
                  <p className="text-muted-foreground/60 mt-1 text-xs">
                    Le dossier PDF n&apos;a pas encore été téléversé
                  </p>
                </div>
              </div>
            )}
          </div>
        </>
      ) : (
        <InfoComplementaires
          universiteStats={universiteStats}
          universiteHistory={universiteHistory ?? []}
          sessionYear={sessionYear}
        />
      )}
    </div>
  )
}

interface BoutonOngletProps {
  actif: boolean
  onClick: () => void
  icon: React.ReactNode
  label: string
}

function BoutonOnglet({ actif, onClick, icon, label }: BoutonOngletProps) {
  return (
    <button
      onClick={onClick}
      className={cn(
        "flex cursor-pointer items-center gap-2 border-b-2 px-3 py-3 text-sm font-semibold transition-colors",
        actif ? "border-primary text-primary" : "text-muted-foreground hover:text-foreground border-transparent"
      )}
    >
      {icon}
      {label}
    </button>
  )
}

// ============================================
// Info complémentaires
// ============================================

interface InfoComplementairesProps {
  universiteStats?: StatistiquesUniversite | null
  universiteHistory: CandidatureUniversite[]
  sessionYear?: number
}

function InfoComplementaires({ universiteStats, universiteHistory, sessionYear }: InfoComplementairesProps) {
  if (!universiteStats) {
    return (
      <div className="flex-1 overflow-auto">
        <div className="text-muted-foreground py-8 text-center">
          <Building2 className="mx-auto mb-2 h-10 w-10 opacity-30" />
          <p className="text-sm">Aucune donnée disponible</p>
        </div>
      </div>
    )
  }

  return (
    <div className="flex-1 overflow-auto">
      <div className="space-y-4 p-4">
        {/* Header */}
        <div className="flex items-center gap-3">
          <div className="bg-primary/10 flex h-10 w-10 shrink-0 items-center justify-center rounded-full">
            <Building2 className="text-primary h-5 w-5" />
          </div>
          <div className="min-w-0">
            <h3 className="text-foreground truncate text-base font-bold">{universiteStats.universite.nom}</h3>
            <p className="text-muted-foreground text-xs">{universiteStats.universite.pays ?? "—"}</p>
          </div>
        </div>

        {/* Statistiques résumées */}
        <div className="grid grid-cols-2 gap-2 sm:grid-cols-4">
          <StatCard
            label={`Candidatures ${sessionYear ?? new Date().getFullYear()}`}
            value={universiteStats.candidatures_annee_courante}
          />
          <StatCard
            label={`Avant ${sessionYear ?? new Date().getFullYear()}`}
            value={universiteStats.candidatures_annees_precedentes}
            variant="muted"
          />
          <StatCard label="Recrutés" value={universiteStats.recrutes} variant="success" />
          <StatCard label="Niveau" value={universiteStats.niveau} isText />
        </div>

        {/* Commentaires */}
        {universiteStats.commentaires.length > 0 && (
          <div className="bg-muted/50 rounded-lg p-3">
            <p className="text-muted-foreground mb-1 text-xs font-semibold uppercase">Commentaires</p>
            {universiteStats.commentaires.map((commentaire, i) => (
              <p key={i} className="text-foreground text-sm">
                {commentaire}
              </p>
            ))}
          </div>
        )}

        {/* Liste des candidatures */}
        <div>
          <h4 className="text-foreground mb-2 text-sm font-semibold">Candidatures de cette université</h4>
          <div className="border-border bg-card overflow-hidden rounded-lg border">
            <table className="w-full text-sm">
              <thead>
                <tr className="bg-muted/50 border-border border-b">
                  <th className="text-muted-foreground px-3 py-2 text-left font-semibold">Candidat</th>
                  <th className="text-muted-foreground px-2 py-2 text-center font-semibold">Année</th>
                  <th className="text-muted-foreground px-2 py-2 text-center font-semibold">Niveau</th>
                  <th className="text-muted-foreground px-2 py-2 text-center font-semibold">Moyenne</th>
                </tr>
              </thead>
              <tbody>
                {universiteHistory.map((candidature, index) => (
                  <tr key={index} className={cn(index < universiteHistory.length - 1 && "border-border border-b")}>
                    <td className="px-3 py-2">
                      <span className="font-medium">
                        {candidature.candidat_prenom} {candidature.candidat_nom}
                      </span>
                    </td>
                    <td className="text-muted-foreground px-2 py-2 text-center">{candidature.annee ?? "—"}</td>
                    <td className="px-2 py-2 text-center">
                      <span className="bg-secondary rounded px-2 py-0.5 text-xs font-medium">
                        {candidature.niveau ?? "—"}
                      </span>
                    </td>
                    <td className="px-2 py-2 text-center font-medium">{candidature.moyenne ?? "—"}</td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>

          {universiteHistory.length === 0 && (
            <div className="text-muted-foreground border-border rounded-lg border py-6 text-center">
              <p className="text-sm">Aucune candidature trouvée</p>
            </div>
          )}
        </div>
      </div>
    </div>
  )
}

// Composants utilitaires

interface StatCardProps {
  label: string
  value: string | number
  variant?: "default" | "muted" | "success"
  isText?: boolean
}

function StatCard({ label, value, variant = "default", isText = false }: StatCardProps) {
  const valueClass =
    variant === "success" ? "text-green-600" : variant === "muted" ? "text-muted-foreground" : "text-foreground"

  return (
    <div className="bg-card border-border rounded-lg border p-2.5">
      <p className="text-muted-foreground truncate text-[10px] font-semibold uppercase">{label}</p>
      <p className={cn("mt-0.5 text-lg font-bold", valueClass, isText && "text-sm")}>{value}</p>
    </div>
  )
}
