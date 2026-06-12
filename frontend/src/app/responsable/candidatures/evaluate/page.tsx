"use client"

import { Suspense, useRef, useCallback, useState, useEffect } from "react"
import { useQueryClient } from "@tanstack/react-query"
import { queryKeys } from "@/api"
import { useSearchParams } from "next/navigation"
import { toast } from "sonner"

import { CheckCircle, Undo2 } from "lucide-react"
import { Skeleton } from "@/components/ui/skeleton"
import { Label } from "@/components/ui/label"
import { Button } from "@/components/ui/button"
import { SearchableSelect } from "@/components/ui/searchable-select"
import { Card, CardContent } from "@/components/ui/card"
import {
  PDFViewerPanel,
  CandidateHeader,
  AnnotationForm,
  ActionFooter,
  type DonneesCandidature,
  type Categorie,
  type TransfertData
} from "@/components/evaluate"
import {
  useResponsableCandidature,
  useResponsableCandidatureUpdate,
  useResponsableAnnotationUpdate
} from "@/api/hooks/responsable/useCandidatures"
import { useResponsableUniversiteStats, useResponsableUniversiteHistory } from "@/api/hooks/responsable/useUniversite"
import { useCandidatureCategories, useCandidatureEvaluations, useCandidatureStatuts, useRefusalReasons } from "@/api/hooks/usePublic"
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogFooter,
  DialogHeader,
  DialogTitle
} from "@/components/ui/dialog"
import type { AnnotationUpdatePayload } from "@/api/types"

function ContenuEvaluation() {
  const searchParams = useSearchParams()
  const candidatureId = Number(searchParams.get("id") || "0")

  const { data: candidatureResponse, isLoading } = useResponsableCandidature(candidatureId)
  const candidatureUpdate = useResponsableCandidatureUpdate()
  const annotationUpdate = useResponsableAnnotationUpdate()
  const { data: categories = [] } = useCandidatureCategories()
  const { data: evaluations = [] } = useCandidatureEvaluations()
  const { data: statuts = [] } = useCandidatureStatuts()
  const { data: refusalReasons = [] } = useRefusalReasons()
  const { data: universiteStatsResponse } = useResponsableUniversiteStats(candidatureId)
  const { data: universiteHistoryResponse } = useResponsableUniversiteHistory(candidatureId)
  const [localStatutId, setLocalStatutId] = useState<number | null>(null)

  useEffect(() => {
    setLocalStatutId(candidatureResponse?.data?.statut?.id ?? null)
  }, [candidatureResponse?.data?.statut?.id])
  const queryClient = useQueryClient()

  // Keep latest annotation payload in a ref so the save button can use it
  const latestAnnotationRef = useRef<AnnotationUpdatePayload | null>(null)
  const [isDirty, setIsDirty] = useState(false)
  const [selectedEvaluationId, setSelectedEvaluationId] = useState<number | null>(null)
  const [evaluationInitialized, setEvaluationInitialized] = useState(false)
  const [refusalDialogOpen, setRefusalDialogOpen] = useState(false)
  const [selectedRefusalReasonId, setSelectedRefusalReasonId] = useState<number | null>(null)
  const [pendingRefusalEvalId, setPendingRefusalEvalId] = useState<number | null>(null)

  const handleFormChange = useCallback((data: AnnotationUpdatePayload) => {
    latestAnnotationRef.current = data
    setIsDirty(true)
  }, [])

  const handleCategorie = (categorie: Categorie) => {
    const matchingCategory = categories.find((c) => c.nom.toLowerCase() === categorie.toLowerCase())
    if (!matchingCategory || candidatureId <= 0) return
    candidatureUpdate.mutate({
      id: candidatureId,
      payload: { categorie_id: matchingCategory.id }
    })
  }

  const handleTransferer = (data: TransfertData) => {
    if (candidatureId > 0 && data.evaluateurId) {
      candidatureUpdate.mutate({
        id: candidatureId,
        payload: { evaluateur_id: Number(data.evaluateurId) }
      })
    }
  }

  const handleEvaluationChange = (value: number | string | null) => {
    if (!candidatureResponse?.data?.categorie) return
    const evalId = value as number | null

    // Check if the selected evaluation is "Refusé"
    const selectedEval = evaluations.find((e) => e.id === evalId)
    if (selectedEval?.nom === "Refusé") {
      setPendingRefusalEvalId(evalId)
      setSelectedRefusalReasonId(null)
      setRefusalDialogOpen(true)
      return
    }

    // For non-refusal evaluations, clear refusal_reason_id and save directly
    setSelectedEvaluationId(evalId)
    if (candidatureId > 0) {
      candidatureUpdate.mutate(
        {
          id: candidatureId,
          payload: { evaluation_id: evalId, refusal_reason_id: null }
        },
        {
          onSuccess: () => {
            toast.success("Décision finale enregistrée")
          },
          onError: () => {
            toast.error("Erreur lors de l'enregistrement de la décision")
          }
        }
      )
    }
  }

  const handleConfirmRefusal = () => {
    if (!selectedRefusalReasonId || !pendingRefusalEvalId || candidatureId <= 0) return
    setSelectedEvaluationId(pendingRefusalEvalId)
    candidatureUpdate.mutate(
      {
        id: candidatureId,
        payload: {
          evaluation_id: pendingRefusalEvalId,
          refusal_reason_id: selectedRefusalReasonId
        }
      },
      {
        onSuccess: () => {
          toast.success("Décision finale enregistrée")
          setRefusalDialogOpen(false)
          setPendingRefusalEvalId(null)
          setSelectedRefusalReasonId(null)
        },
        onError: () => {
          toast.error("Erreur lors de l'enregistrement de la décision")
        }
      }
    )
  }

  const handleCancelRefusal = () => {
    setRefusalDialogOpen(false)
    setPendingRefusalEvalId(null)
    setSelectedRefusalReasonId(null)
  }

  const handleEnregistrerBrouillon = () => {
    if (latestAnnotationRef.current && candidatureId > 0) {
      annotationUpdate.mutate(
        { id: candidatureId, payload: latestAnnotationRef.current },
        {
          onSuccess: () => {
            setIsDirty(false)
            toast.success("Candidature enregistrée avec succès")
          },
          onError: () => {
            toast.error("Erreur lors de l'enregistrement")
          }
        }
      )
    }
  }

  const handleToggleTreated = () => {
    if (candidatureId <= 0) return
    const isTreated = !!candidatureResponse?.data?.treated_at
    candidatureUpdate.mutate(
      {
        id: candidatureId,
        payload: { treated_at: isTreated ? null : new Date().toISOString() }
      },
      {
        onSuccess: () => {
          toast.success(isTreated ? "Candidature marquée comme non traitée" : "Candidature marquée comme traitée")
        },
        onError: () => {
          toast.error("Erreur lors de la mise à jour")
        }
      }
    )
  }

  if (!candidatureId) {
    return (
      <div className="flex h-full items-center justify-center py-12">
        <p className="text-destructive">Identifiant de candidature manquant</p>
      </div>
    )
  }

  if (isLoading) {
    return <SqueletteChargement />
  }

  const candidature = candidatureResponse?.data
  if (!candidature) {
    return (
      <div className="flex h-full items-center justify-center py-12">
        <p className="text-destructive">Candidature introuvable</p>
      </div>
    )
  }

  // Initialize evaluation_id from API data (once)
  if (!evaluationInitialized) {
    setSelectedEvaluationId(candidature.evaluation?.id ?? null)
    setEvaluationInitialized(true)
  }

  // Map API data to CandidateHeader expected type
  const donneesCandidature: DonneesCandidature = {
    id: String(candidature.id),
    nom: candidature.candidat?.nom ?? "",
    prenom: candidature.candidat?.prenom ?? "",
    reference: candidature.id_externe ?? `#${candidature.id}`,
    statut: (candidature.statut?.nom as DonneesCandidature["statut"]) ?? "en_attente",
    dateDepot: candidature.created_at
      ? new Date(candidature.created_at).toLocaleDateString("fr-FR", {
          day: "numeric",
          month: "short",
          year: "numeric"
        })
      : "",
    photoUrl: ""
  }

  const nomCompletCandidat = `${donneesCandidature.prenom} ${donneesCandidature.nom}`

  // Derive current category from API data
  const categorieActuelle = (candidature.categorie?.nom?.toLowerCase() as Categorie) ?? null

  // Map session evaluateurs for transfer dialog
  const evaluateurs = candidature.evaluateur
    ? [
        {
          id: String(candidature.evaluateur.id),
          nom: candidature.evaluateur.nom,
          prenom: candidature.evaluateur.prenom
        }
      ]
    : []

  // Map evaluations for the selector
  const evaluationOptions = evaluations.map((e) => ({
    value: e.id,
    label: e.nom
  }))

  return (
    <div className="flex h-[calc(100vh-64px)] overflow-hidden">
      {/* Panneau gauche - Visionneuse PDF */}
      <div className="hidden shrink-0 lg:block lg:w-[45%] xl:w-1/2">
        <PDFViewerPanel
          documentUrl={candidature.pdf_url ?? undefined}
          universiteStats={universiteStatsResponse?.data}
          universiteHistory={universiteHistoryResponse?.data}
          sessionYear={
            candidature.session?.date_debut ? new Date(candidature.session.date_debut).getFullYear() : undefined
          }
        />
      </div>

      {/* Panneau droit - Formulaire d'annotation */}
      <div className="bg-card flex h-full min-w-0 flex-1 flex-col overflow-hidden">
        <CandidateHeader
          candidature={donneesCandidature}
          statuses={statuts}
          currentStatutId={localStatutId}
          onStatusChange={(statutId) => {
            if (candidatureId <= 0) return
            const previous = localStatutId
            // optimistic update
            setLocalStatutId(statutId ?? null)

            candidatureUpdate.mutate(
              { id: candidatureId, payload: { statut_id: statutId ?? undefined } },
              {
                onSuccess: (_data, variables) => {
                  // Ensure the detail query is refreshed
                  queryClient.invalidateQueries({ queryKey: queryKeys.responsableCandidatures.detail(variables.id) })
                  toast.success("Statut mis à jour")
                },
                onError: () => {
                  setLocalStatutId(previous)
                  toast.error("Erreur lors de la mise à jour du statut")
                }
              }
            )
          }}
        />

        <div className="flex-1 overflow-y-auto p-4 sm:p-6 lg:p-8">
          <div className="mx-auto max-w-3xl">
            {/* Décision finale - uniquement pour le responsable */}
            <Card className="border-primary/20 bg-primary/5 mb-6">
              <CardContent className="pt-5 pb-4">
                <div className="space-y-2">
                  <Label className="text-primary text-xs font-semibold tracking-wider uppercase">
                    Décision finale (Responsable)
                  </Label>
                  {categorieActuelle ? (
                    <div className="space-y-3">
                      <SearchableSelect
                        options={evaluationOptions}
                        value={selectedEvaluationId}
                        onChange={handleEvaluationChange}
                        placeholder="Sélectionner une décision finale..."
                        searchPlaceholder="Rechercher..."
                        emptyMessage="Aucune évaluation trouvée"
                      />
                    </div>
                  ) : (
                    <p className="text-muted-foreground text-sm italic">
                      La candidature doit être catégorisée avant de pouvoir attribuer une décision finale.
                    </p>
                  )}
                </div>
              </CardContent>
            </Card>

            <AnnotationForm candidat={candidature.candidat} onFormChange={handleFormChange} />
          </div>
        </div>

        <ActionFooter
          candidatNom={nomCompletCandidat}
          candidatRef={donneesCandidature.reference}
          evaluateurs={evaluateurs}
          categorieActuelle={categorieActuelle}
          onCategorie={handleCategorie}
          onTransferer={handleTransferer}
          onEnregistrerBrouillon={handleEnregistrerBrouillon}
          isSaving={annotationUpdate.isPending}
          isSaveDisabled={!isDirty}
        />
      {/* Dialog motif de refus */}
      <Dialog open={refusalDialogOpen} onOpenChange={(open) => !open && handleCancelRefusal()}>
        <DialogContent className="sm:max-w-md">
          <DialogHeader>
            <DialogTitle>Motif de refus</DialogTitle>
            <DialogDescription>
              Veuillez sélectionner un motif de refus pour <strong>{nomCompletCandidat}</strong>.
            </DialogDescription>
          </DialogHeader>
          <div className="space-y-2 py-4">
            <Label className="text-muted-foreground text-xs font-semibold tracking-wider uppercase">
              Motif de refus
            </Label>
            <div className="space-y-2">
              {refusalReasons.map((reason) => (
                <label
                  key={reason.id}
                  className={`flex cursor-pointer items-center gap-3 rounded-lg border p-3 transition-colors ${
                    selectedRefusalReasonId === reason.id
                      ? "border-primary bg-primary/5"
                      : "border-border hover:bg-secondary"
                  }`}
                >
                  <input
                    type="radio"
                    name="refusal-reason"
                    value={reason.id}
                    checked={selectedRefusalReasonId === reason.id}
                    onChange={() => setSelectedRefusalReasonId(reason.id)}
                    className="accent-primary h-4 w-4"
                  />
                  <span className="text-sm font-medium">{reason.nom}</span>
                </label>
              ))}
            </div>
          </div>
          <DialogFooter className="gap-2 sm:gap-0">
            <Button variant="outline" onClick={handleCancelRefusal}>
              Annuler
            </Button>
            <Button
              onClick={handleConfirmRefusal}
              disabled={!selectedRefusalReasonId || candidatureUpdate.isPending}
              className="bg-red-600 hover:bg-red-700"
            >
              {candidatureUpdate.isPending ? "Enregistrement..." : "Confirmer le refus"}
            </Button>
          </DialogFooter>
        </DialogContent>
      </Dialog>
      </div>
    </div>
  )
}

function SqueletteChargement() {
  return (
    <div className="flex h-[calc(100vh-64px)] overflow-hidden">
      <div className="border-border hidden border-r lg:block lg:w-[45%] xl:w-1/2">
        <div className="w-full space-y-4 p-6">
          <Skeleton className="h-12 w-full" />
          <Skeleton className="h-8 w-full" />
          <Skeleton className="h-[60vh] w-full" />
        </div>
      </div>
      <div className="min-w-0 flex-1 space-y-4 p-6">
        <Skeleton className="h-20 w-full" />
        <Skeleton className="h-12 w-full" />
        <Skeleton className="h-48 w-full" />
        <Skeleton className="h-48 w-full" />
        <Skeleton className="h-48 w-full" />
      </div>
    </div>
  )
}

export default function PageEvaluationResponsable() {
  return (
    <Suspense fallback={<SqueletteChargement />}>
      <ContenuEvaluation />
    </Suspense>
  )
}
