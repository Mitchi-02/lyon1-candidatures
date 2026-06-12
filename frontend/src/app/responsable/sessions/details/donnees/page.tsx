"use client"

import { useState, Suspense, useEffect } from "react"
import { useSearchParams } from "next/navigation"
import { Table, FileArchive, Cog, HelpCircle } from "lucide-react"

import { Button } from "@/components/ui/button"
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card"
import { AlertBox } from "@/components/ui/alert-box"
import { PageHeader } from "@/components/PageHeader"
import { Skeleton } from "@/components/ui/skeleton"
import { FileDropZone, UploadQueue, UploadStats, RecentBatches, type UploadFile, type Batch } from "@/components/upload"
import { useResponsableSession } from "@/api/hooks/responsable"
import { useChunkedUpload } from "@/hooks/useChunkedUpload"
import {
  useProcessUpload,
  useUploadBatches,
  useBatchStatus,
  useInvalidateUploadData
} from "@/api/hooks/responsable/useUploads"

interface ResultMessage {
  type: "success" | "error" | "warning"
  title: string
  description: string
}

function DonneesContent() {
  const searchParams = useSearchParams()
  const sessionId = Number(searchParams.get("sessionId") || 0)

  const { data: sessionData, isLoading: isLoadingSession } = useResponsableSession(sessionId)
  const { data: batchesData } = useUploadBatches(sessionId)
  const processUploadMutation = useProcessUpload()
  const { upload } = useChunkedUpload()
  const invalidateUploadData = useInvalidateUploadData()

  const sessionName = sessionData?.data?.nom || "Session"

  const [uploadFiles, setUploadFiles] = useState<UploadFile[]>([])
  const [completedUploads, setCompletedUploads] = useState<Map<string, string>>(new Map())
  const [processingBatchId, setProcessingBatchId] = useState<number | null>(null)
  const [resultMessage, setResultMessage] = useState<ResultMessage | null>(null)

  const hasBordereauCompleted = Array.from(completedUploads.keys()).some(
    (id) => uploadFiles.find((f) => f.id === id)?.type === "spreadsheet"
  )

  const hasArchiveCompleted = Array.from(completedUploads.keys()).some(
    (id) => uploadFiles.find((f) => f.id === id)?.type === "archive"
  )

  const hasAnyCompleted = hasBordereauCompleted || hasArchiveCompleted

  const { data: batchStatus } = useBatchStatus(processingBatchId, processingBatchId !== null)

  // Monitor batch processing status
  useEffect(() => {
    if (!batchStatus) return

    if (batchStatus.status === "completed") {
      const newCount = batchStatus.candidates || 0
      const dupes = batchStatus.duplicates || 0
      const missing = batchStatus.missingPdfs || 0

      const parts: string[] = []
      if (newCount > 0) {
        parts.push(
          `${newCount} nouvelle${newCount > 1 ? "s" : ""} candidature${newCount > 1 ? "s" : ""} créée${newCount > 1 ? "s" : ""}`
        )
      }
      if (dupes > 0) {
        parts.push(`${dupes} doublon${dupes > 1 ? "s" : ""} mis à jour`)
      }
      if (missing > 0) {
        parts.push(`${missing} dossier${missing > 1 ? "s" : ""} PDF manquant${missing > 1 ? "s" : ""}`)
      }

      setResultMessage({
        type: dupes > 0 && newCount === 0 ? "warning" : "success",
        title: dupes > 0 && newCount === 0 ? "Doublons détectés" : "Traitement terminé",
        description: parts.length > 0 ? parts.join(" · ") : "Aucune candidature traitée"
      })
      setProcessingBatchId(null)
      setUploadFiles([])
      setCompletedUploads(new Map())
      invalidateUploadData(sessionId)
    } else if (batchStatus.status === "error") {
      setResultMessage({
        type: "error",
        title: "Erreur de traitement",
        description: batchStatus.error || "Une erreur est survenue lors du traitement"
      })
      setProcessingBatchId(null)
      invalidateUploadData(sessionId)
    }
  }, [batchStatus, sessionId, invalidateUploadData])

  const handleBordereauSelect = async (file: File) => {
    setResultMessage(null)
    const fileId = Date.now().toString()
    const newFile: UploadFile = {
      id: fileId,
      name: file.name,
      type: "spreadsheet",
      status: "uploading",
      progress: 0
    }
    setUploadFiles((prev) => [...prev, newFile])

    try {
      await upload({
        file,
        sessionId,
        filetype: "bordereau",
        onProgress: (progress) => {
          setUploadFiles((prev) => prev.map((f) => (f.id === fileId ? { ...f, progress } : f)))
        },
        onComplete: (result) => {
          setUploadFiles((prev) => prev.map((f) => (f.id === fileId ? { ...f, status: "completed" } : f)))
          setCompletedUploads((prev) => new Map(prev).set(fileId, result.filename))
        },
        onError: (error) => {
          setUploadFiles((prev) => prev.map((f) => (f.id === fileId ? { ...f, status: "error" } : f)))
          setResultMessage({
            type: "error",
            title: "Erreur de téléchargement",
            description: error.message
          })
        }
      })
    } catch (error) {
      // Error already handled by onError callback
    }
  }

  const handleSingleDossierUpload = async (file: File) => {
    const fileId = `${Date.now()}-${Math.random().toString(36).slice(2)}`
    const newFile: UploadFile = {
      id: fileId,
      name: file.name,
      type: "archive",
      status: "uploading",
      progress: 0
    }
    setUploadFiles((prev) => [...prev, newFile])

    try {
      await upload({
        file,
        sessionId,
        filetype: "zip",
        onProgress: (progress) => {
          setUploadFiles((prev) => prev.map((f) => (f.id === fileId ? { ...f, progress } : f)))
        },
        onComplete: (result) => {
          setUploadFiles((prev) => prev.map((f) => (f.id === fileId ? { ...f, status: "completed" } : f)))
          setCompletedUploads((prev) => new Map(prev).set(fileId, result.filename))
        },
        onError: (error) => {
          setUploadFiles((prev) => prev.map((f) => (f.id === fileId ? { ...f, status: "error" } : f)))
          setResultMessage({
            type: "error",
            title: "Erreur de téléchargement",
            description: error.message
          })
        }
      })
    } catch (error) {
      // Error already handled by onError callback
    }
  }

  const handleDossiersSelect = async (files: File[]) => {
    setResultMessage(null)
    for (const file of files) {
      handleSingleDossierUpload(file)
    }
  }

  const handleRemoveFile = (id: string) => {
    setUploadFiles((prev) => prev.filter((f) => f.id !== id))
    setCompletedUploads((prev) => {
      const newMap = new Map(prev)
      newMap.delete(id)
      return newMap
    })
  }

  const handleCancelUpload = (id: string) => {
    setUploadFiles((prev) => prev.filter((f) => f.id !== id))
  }

  const handleProcessUpload = async () => {
    setResultMessage(null)

    const bordereauFile = Array.from(completedUploads.entries()).find(([id]) => {
      const file = uploadFiles.find((f) => f.id === id)
      return file?.type === "spreadsheet"
    })

    const archiveFilenames = Array.from(completedUploads.entries())
      .filter(([id]) => uploadFiles.find((f) => f.id === id)?.type === "archive")
      .map(([, filename]) => filename)

    try {
      const result = await processUploadMutation.mutateAsync({
        sessionId,
        bordereauFilename: bordereauFile?.[1],
        archiveFilenames: archiveFilenames.length > 0 ? archiveFilenames : undefined
      })

      setProcessingBatchId(result.batchId)
    } catch (error) {
      setResultMessage({
        type: "error",
        title: "Erreur",
        description: error instanceof Error ? error.message : "Erreur lors du lancement du traitement"
      })
    }
  }

  // Transform batches for display
  const batches: Batch[] =
    batchesData?.data.map((batch) => ({
      id: `#BATCH-${batch.id}`,
      date: new Date(batch.created_at).toLocaleDateString("fr-FR", {
        day: "numeric",
        month: "short",
        year: "numeric"
      }),
      status:
        batch.status === "completed"
          ? "completed"
          : batch.status === "error"
            ? "error"
            : batch.status === "processing"
              ? "processing"
              : "warning",
      candidateCount: batch.processed_candidates || 0
    })) || []

  // Stats from session data (computed from actual candidatures)
  const totalCandidates = sessionData?.data?.candidatures_count || 0
  const filesProcessed = sessionData?.data?.candidatures_with_pdf || 0
  const missingDossiers = sessionData?.data?.candidatures_missing_pdf || 0

  if (!sessionId) {
    return (
      <div className="flex h-full items-center justify-center py-12">
        <p className="text-destructive">Identifiant de session manquant</p>
      </div>
    )
  }

  if (isLoadingSession) {
    return (
      <div className="flex w-full flex-col">
        <div className="mx-auto flex w-full max-w-400 flex-col gap-6 p-6">
          <Skeleton className="h-12 w-64" />
          <div className="grid grid-cols-1 gap-8 lg:grid-cols-12">
            <div className="lg:col-span-7">
              <Skeleton className="h-96 w-full" />
            </div>
            <div className="lg:col-span-5">
              <Skeleton className="h-96 w-full" />
            </div>
          </div>
        </div>
      </div>
    )
  }

  return (
    <div className="flex w-full flex-col">
      <PageHeader
        breadcrumbs={[
          { label: "Accueil", href: "/responsable" },
          { label: "Sessions", href: "/responsable/sessions" },
          { label: sessionName, href: `/responsable/sessions/details?sessionId=${sessionId}` },
          { label: "Chargement des candidatures" }
        ]}
        title="Chargement des données"
        description={`Gérez et traitez les candidatures pour ${sessionName}. Téléchargez les listes et dossiers pour générer des statistiques.`}
        actions={
          <Button variant="outline">
            <HelpCircle className="h-5 w-5" />
            <span>Guide d'aide</span>
          </Button>
        }
      />

      <div className="mx-auto flex w-full max-w-400 flex-col gap-6 p-6">
        <div className="grid grid-cols-1 gap-8 lg:grid-cols-12">
          {/* Left Column: Upload Area */}
          <div className="flex flex-col gap-6 lg:col-span-7">
            {/* Upload Container */}
            <Card>
              <CardHeader className="pb-4">
                <CardTitle className="flex items-center gap-2 text-lg">
                  <span className="text-primary">
                    <svg className="h-5 w-5" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth={2}>
                      <path
                        strokeLinecap="round"
                        strokeLinejoin="round"
                        d="M7 16a4 4 0 01-.88-7.903A5 5 0 1115.9 6L16 6a5 5 0 011 9.9M15 13l-3-3m0 0l-3 3m3-3v12"
                      />
                    </svg>
                  </span>
                  Téléchargement de fichiers
                </CardTitle>
              </CardHeader>
              <CardContent className="flex flex-col gap-6">
                {/* Drop Zones */}
                <div className="grid grid-cols-1 gap-4 md:grid-cols-2">
                  <FileDropZone
                    icon={Table}
                    title="Fichier Bordereau"
                    description="Excel (.xlsx) ou CSV"
                    accept=".xlsx,.csv"
                    onFileSelect={handleBordereauSelect}
                  />
                  <FileDropZone
                    icon={FileArchive}
                    title="Archive Dossiers"
                    description="ZIP (.zip) ou PDF (.pdf)"
                    accept=".zip,.pdf"
                    multiple
                    onFilesSelect={handleDossiersSelect}
                  />
                </div>

                {/* Upload Queue */}
                <UploadQueue files={uploadFiles} onRemove={handleRemoveFile} onCancel={handleCancelUpload} />

                {/* Actions */}
                <div className="border-border flex justify-end border-t pt-4">
                  <Button
                    className="shadow-primary/30 shadow-md"
                    onClick={handleProcessUpload}
                    disabled={!hasAnyCompleted || !!processingBatchId || processUploadMutation.isPending}
                  >
                    <Cog className="h-5 w-5" />
                    <span>{processingBatchId ? "Traitement en cours..." : "Traiter le chargement"}</span>
                  </Button>
                </div>
              </CardContent>
            </Card>

            {/* Recent Batches (Desktop) */}
            <div className="hidden lg:block">
              <RecentBatches batches={batches} />
            </div>
          </div>

          {/* Right Column: Statistics */}
          <div className="flex flex-col gap-6 lg:col-span-5">
            {/* KPI Stats */}
            <UploadStats
              totalCandidates={totalCandidates}
              filesProcessed={filesProcessed}
              missingDossiers={missingDossiers}
              percentageChange={0}
            />

            {/* Result Message (success/error/warning) */}
            {resultMessage && (
              <AlertBox variant={resultMessage.type} title={resultMessage.title}>
                {resultMessage.description}
              </AlertBox>
            )}

            {/* Processing Status */}
            {processingBatchId && (
              <AlertBox variant="info" title="Traitement en cours">
                {batchStatus?.status === "processing"
                  ? `Progression : ${batchStatus.progress}%`
                  : "Lancement du traitement..."}
              </AlertBox>
            )}

            {/* Missing Dossiers Alert */}
            {!processingBatchId && !resultMessage && missingDossiers > 0 && (
              <AlertBox variant="warning" title="Action requise">
                {missingDossiers} candidat{missingDossiers > 1 ? "s" : ""} n&apos;ont pas de dossiers PDF. Veuillez
                télécharger un ZIP supplémentaire ou attacher manuellement les fichiers dans le tableau de bord.
              </AlertBox>
            )}
          </div>
        </div>

        {/* Recent Batches (Mobile) */}
        <div className="lg:hidden">
          <RecentBatches batches={batches} />
        </div>
      </div>
    </div>
  )
}

export default function DonneesPage() {
  return (
    <Suspense
      fallback={
        <div className="flex w-full flex-col">
          <div className="mx-auto flex w-full max-w-400 flex-col gap-6 p-6">
            <Skeleton className="h-12 w-64" />
            <div className="grid grid-cols-1 gap-8 lg:grid-cols-12">
              <div className="lg:col-span-7">
                <Skeleton className="h-96 w-full" />
              </div>
              <div className="lg:col-span-5">
                <Skeleton className="h-96 w-full" />
              </div>
            </div>
          </div>
        </div>
      }
    >
      <DonneesContent />
    </Suspense>
  )
}
