"use client"

import { Suspense, useRef, useCallback, useState, useEffect } from "react"
import { useSearchParams } from "next/navigation"
import { toast } from "sonner"

import { Skeleton } from "@/components/ui/skeleton"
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
  useEvaluateurCandidature,
  useEvaluateurCandidatureUpdate,
  useAnnotationUpdate
} from "@/api/hooks/evaluateur/useCandidatures"
import { useEvaluateurUniversiteStats, useEvaluateurUniversiteHistory } from "@/api/hooks/evaluateur/useUniversite"
import { useCandidatureCategories, useCandidatureStatuts } from "@/api/hooks/usePublic"
import type { AnnotationUpdatePayload } from "@/api/types"

function ContenuEvaluation() {
  const searchParams = useSearchParams()
  const candidatureId = Number(searchParams.get("id") || "0")

  const { data: candidatureResponse, isLoading } = useEvaluateurCandidature(candidatureId)
  const candidatureUpdate = useEvaluateurCandidatureUpdate()
  const annotationUpdate = useAnnotationUpdate()
  const { data: categories = [] } = useCandidatureCategories()
  const { data: statuts = [] } = useCandidatureStatuts()
  const { data: universiteStatsResponse } = useEvaluateurUniversiteStats(candidatureId)
  const { data: universiteHistoryResponse } = useEvaluateurUniversiteHistory(candidatureId)

  const [localStatutId, setLocalStatutId] = useState<number | null>(null)

  useEffect(() => {
    setLocalStatutId(candidatureResponse?.data?.statut?.id ?? null)
  }, [candidatureResponse?.data?.statut?.id])

  // Keep latest annotation payload in a ref so the save button can use it
  const latestAnnotationRef = useRef<AnnotationUpdatePayload | null>(null)
  const [isDirty, setIsDirty] = useState(false)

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

  const editableStatuts = (statuts || []).filter((s) => ["en_attente", "en_cours"].includes(s.nom))

  const handleStatusChange = (statutId: number | null) => {
    if (candidatureId <= 0) return
    const previous = localStatutId
    setLocalStatutId(statutId ?? null)

    candidatureUpdate.mutate(
      { id: candidatureId, payload: { statut_id: statutId ?? undefined } },
      {
        onSuccess: () => {
          toast.success("Statut mis à jour")
        },
        onError: () => {
          setLocalStatutId(previous)
          toast.error("Erreur lors de la mise à jour du statut")
        }
      }
    )
  }

  const handleTransferer = (data: TransfertData) => {
    if (candidatureId > 0 && data.evaluateurId) {
      candidatureUpdate.mutate({
        id: candidatureId,
        payload: { evaluateur_id: Number(data.evaluateurId) }
      })
    }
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

  // Map API data to CandidateHeader expected type
  const donneesCandidature: DonneesCandidature = {
    id: String(candidature.id),
    nom: candidature.candidat?.nom ?? "",
    prenom: candidature.candidat?.prenom ?? "",
    reference: candidature.id_externe ?? `#${candidature.id}`,
    // If candidature has a category, present it as 'categorisee' to the evaluateur
    statut:
      (candidature.categorie?.nom
        ? ("categorisee" as DonneesCandidature["statut"])
        : (candidature.statut?.nom as DonneesCandidature["statut"])) ?? "en_attente",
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
  const isCategorized = !!candidature.categorie?.nom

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

  return (
    <div className="flex h-[calc(100vh-64px)] overflow-hidden">
      <div className="hidden shrink-0 lg:block lg:w-[45%] xl:w-1/2">
        <PDFViewerPanel
          documentUrl={candidature.pdf_url ?? undefined}
          universiteStats={universiteStatsResponse?.data}
          universiteHistory={universiteHistoryResponse?.data}
          sessionYear={candidature.session?.date_debut ? new Date(candidature.session.date_debut).getFullYear() : undefined}
        />
      </div>

      <div className="bg-card flex h-full min-w-0 flex-1 flex-col overflow-hidden">
        <CandidateHeader
          candidature={donneesCandidature}
          {...(!isCategorized
            ? {
                statuses: editableStatuts,
                currentStatutId: localStatutId,
                onStatusChange: handleStatusChange
              }
            : {})}
        />

        <div className="flex-1 overflow-y-auto p-4 sm:p-6 lg:p-8">
          <div className="mx-auto max-w-3xl">
            <AnnotationForm candidat={candidature.candidat} onFormChange={handleFormChange} />
          </div>
        </div>

        <ActionFooter
          candidatNom={nomCompletCandidat}
          candidatRef={donneesCandidature.reference}
          evaluateurs={evaluateurs}
          categorieActuelle={categorieActuelle}
          onCategorie={
            // Only allow categorization when candidature is in progress
            (
              localStatutId
                ? (statuts || []).find((s) => s.id === localStatutId)?.nom === "en_cours"
                : candidature.statut?.nom === "en_cours"
            )
              ? handleCategorie
              : undefined
          }
          onTransferer={handleTransferer}
          onEnregistrerBrouillon={handleEnregistrerBrouillon}
          isSaving={annotationUpdate.isPending}
          isSaveDisabled={!isDirty}
        />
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
        <Skeleton className="h-48 w-full" />
        <Skeleton className="h-48 w-full" />
        <Skeleton className="h-48 w-full" />
      </div>
    </div>
  )
}

export default function PageEvaluationCandidature() {
  return (
    <Suspense fallback={<SqueletteChargement />}>
      <ContenuEvaluation />
    </Suspense>
  )
}
