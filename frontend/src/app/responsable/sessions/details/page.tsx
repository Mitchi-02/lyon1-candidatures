"use client"

import { useSearchParams } from "next/navigation"
import { Suspense, useState } from "react"
import Link from "next/link"
import { Users, Upload, Calendar, Clock, AlertTriangle, ArrowRight, Eye, Mail } from "lucide-react"

import { Card, CardContent, CardHeader, CardTitle, CardDescription } from "@/components/ui/card"
import { Badge } from "@/components/ui/badge"
import { Dialog, DialogContent, DialogDescription, DialogHeader, DialogTitle } from "@/components/ui/dialog"
import { PageHeader } from "@/components/PageHeader"
import { cn } from "@/lib/utils"
import { useResponsableSession } from "@/api/hooks/responsable"
import { SESSION_TYPE_CONFIG, EVALUATOR_COLORS, EVALUATOR_COLOR_CLASSES } from "@/lib/constants"
import { Skeleton } from "@/components/ui/skeleton"
import type { SessionEvaluateur } from "@/api/types"

function SessionDetailContent() {
  const searchParams = useSearchParams()
  const sessionId = searchParams.get("sessionId")
  const [evaluatorsDialogOpen, setEvaluatorsDialogOpen] = useState(false)

  const { data, isLoading, error } = useResponsableSession(Number(sessionId) || 0)

  if (!sessionId) {
    return (
      <div className="flex h-full items-center justify-center py-12">
        <p className="text-destructive">Identifiant de session manquant</p>
      </div>
    )
  }

  if (isLoading) {
    return (
      <div className="flex w-full flex-col">
        <div className="mx-auto flex w-full max-w-400 flex-col gap-6 p-6">
          <Skeleton className="h-12 w-64" />
          <div className="grid grid-cols-1 gap-4 sm:grid-cols-2 lg:grid-cols-4">
            {Array.from({ length: 4 }).map((_, i) => (
              <Skeleton key={i} className="h-24 w-full" />
            ))}
          </div>
          <div className="grid grid-cols-1 gap-6 md:grid-cols-2">
            {Array.from({ length: 2 }).map((_, i) => (
              <Skeleton key={i} className="h-48 w-full" />
            ))}
          </div>
        </div>
      </div>
    )
  }

  if (error || !data?.data) {
    return (
      <div className="flex h-full items-center justify-center py-12">
        <p className="text-destructive">Session introuvable</p>
      </div>
    )
  }

  const session = data.data
  const typeName = session.type?.nom?.toLowerCase() || "eef"
  const typeKey = (
    typeName === "ecandidat" || typeName === "ecandidats" ? "ecandidats" : "eef"
  ) as keyof typeof SESSION_TYPE_CONFIG
  const typeInfo = SESSION_TYPE_CONFIG[typeKey]

  const startDate = new Date(session.date_debut)
  const endDate = new Date(session.date_fin)
  const now = new Date()

  const isDeadlinePassed = endDate < now
  const daysUntilDeadline = Math.ceil((endDate.getTime() - now.getTime()) / (1000 * 60 * 60 * 24))
  const isDeadlineUrgent = !isDeadlinePassed && daysUntilDeadline <= 14

  const formatDate = (date: Date) => {
    return date.toLocaleDateString("fr-FR", { day: "2-digit", month: "short", year: "numeric" })
  }

  const year = `${startDate.getFullYear()}-${endDate.getFullYear()}`
  const evaluatorCount = session.evaluateurs?.length || 0
  const candidatureCount = session.candidatures_count || 0

  return (
    <div className="flex w-full flex-col">
      <PageHeader
        breadcrumbs={[
          { label: "Accueil", href: "/responsable" },
          { label: "Sessions", href: "/responsable/sessions" },
          { label: session.nom }
        ]}
        title={session.nom}
        description={session.formation?.nom}
        actions={
          <Badge variant={typeInfo.variant} className="border px-3 py-1 text-sm">
            {typeInfo.label}
          </Badge>
        }
      />

      <div className="mx-auto flex w-full max-w-400 flex-col gap-6 p-6">
        {/* Session Info Cards */}
        <div className="grid grid-cols-1 gap-4 sm:grid-cols-2 lg:grid-cols-4">
          <Card>
            <CardContent className="flex items-center gap-4 p-4">
              <div className="bg-primary/10 flex h-10 w-10 items-center justify-center rounded-lg">
                <Calendar className="text-primary h-5 w-5" />
              </div>
              <div>
                <p className="text-muted-foreground text-xs font-medium uppercase">Année</p>
                <p className="text-lg font-semibold">{year}</p>
              </div>
            </CardContent>
          </Card>

          <Card>
            <CardContent className="flex items-center gap-4 p-4">
              <div className="flex h-10 w-10 items-center justify-center rounded-lg bg-blue-500/10">
                <Clock className="h-5 w-5 text-blue-500" />
              </div>
              <div>
                <p className="text-muted-foreground text-xs font-medium uppercase">Date limite</p>
                <p
                  className={cn(
                    "text-lg font-semibold",
                    isDeadlinePassed
                      ? "text-muted-foreground line-through"
                      : isDeadlineUrgent
                        ? "text-orange-600 dark:text-orange-400"
                        : ""
                  )}
                >
                  {isDeadlineUrgent && !isDeadlinePassed && <AlertTriangle className="mr-1 inline h-4 w-4" />}
                  {formatDate(endDate)}
                </p>
              </div>
            </CardContent>
          </Card>

          <Card>
            <CardContent className="flex items-center gap-4 p-4">
              <div className="flex h-10 w-10 items-center justify-center rounded-lg bg-emerald-500/10">
                <Users className="h-5 w-5 text-emerald-500" />
              </div>
              <div>
                <p className="text-muted-foreground text-xs font-medium uppercase">Candidatures</p>
                <p className="text-lg font-semibold">{candidatureCount}</p>
              </div>
            </CardContent>
          </Card>

          <Card>
            <CardContent className="flex items-center gap-4 p-4">
              <div className="flex h-10 w-10 items-center justify-center rounded-lg bg-purple-500/10">
                <Users className="h-5 w-5 text-purple-500" />
              </div>
              <div className="flex-1">
                <p className="text-muted-foreground text-xs font-medium uppercase">Évaluateurs</p>
                <p className="text-lg font-semibold">{evaluatorCount}</p>
              </div>
              {evaluatorCount > 0 && (
                <button
                  onClick={() => setEvaluatorsDialogOpen(true)}
                  className="text-muted-foreground hover:text-purple-500 hover:bg-purple-500/10 rounded-lg p-2 transition-colors"
                  title="Voir les évaluateurs"
                >
                  <Eye className="h-4 w-4" />
                </button>
              )}
            </CardContent>
          </Card>
        </div>

        {/* Navigation Cards */}
        <div className="grid grid-cols-1 gap-6 md:grid-cols-2">
          <Link href={`/responsable/sessions/details/candidatures?sessionId=${sessionId}`}>
            <Card className="group hover:border-primary cursor-pointer transition-all hover:shadow-lg">
              <CardHeader>
                <div className="flex items-center justify-between">
                  <div className="bg-primary/10 flex h-12 w-12 items-center justify-center rounded-xl">
                    <Users className="text-primary h-6 w-6" />
                  </div>
                  <ArrowRight className="text-muted-foreground group-hover:text-primary h-5 w-5 transition-transform group-hover:translate-x-1" />
                </div>
                <CardTitle className="mt-4">Candidatures</CardTitle>
                <CardDescription>
                  Gérez et suivez les candidatures de cette session. Attribuez des évaluateurs et prenez des décisions
                  finales.
                </CardDescription>
              </CardHeader>
              <CardContent>
                <div className="flex items-center gap-2">
                  <Badge variant="outline">{candidatureCount} candidatures</Badge>
                </div>
              </CardContent>
            </Card>
          </Link>

          <Link href={`/responsable/sessions/details/donnees?sessionId=${sessionId}`}>
            <Card className="group hover:border-primary cursor-pointer transition-all hover:shadow-lg">
              <CardHeader>
                <div className="flex items-center justify-between">
                  <div className="flex h-12 w-12 items-center justify-center rounded-xl bg-blue-500/10">
                    <Upload className="h-6 w-6 text-blue-500" />
                  </div>
                  <ArrowRight className="text-muted-foreground group-hover:text-primary h-5 w-5 transition-transform group-hover:translate-x-1" />
                </div>
                <CardTitle className="mt-4">Données</CardTitle>
                <CardDescription>
                  Importez et gérez les données des candidats. Téléchargez les bordereaux Excel et les dossiers PDF.
                </CardDescription>
              </CardHeader>
              <CardContent>
                <div className="flex items-center gap-2">
                  <Badge variant="outline">Importer des fichiers</Badge>
                </div>
              </CardContent>
            </Card>
          </Link>
        </div>

        <EvaluatorsDialog
          open={evaluatorsDialogOpen}
          onOpenChange={setEvaluatorsDialogOpen}
          evaluateurs={session.evaluateurs || []}
        />
      </div>
    </div>
  )
}

function EvaluatorsDialog({
  open,
  onOpenChange,
  evaluateurs,
}: {
  open: boolean
  onOpenChange: (open: boolean) => void
  evaluateurs: SessionEvaluateur[]
}) {
  return (
    <Dialog open={open} onOpenChange={onOpenChange}>
      <DialogContent className="max-w-md">
        <DialogHeader>
          <DialogTitle>Évaluateurs de la session</DialogTitle>
          <DialogDescription>
            {evaluateurs.length} évaluateur{evaluateurs.length > 1 ? "s" : ""} assigné{evaluateurs.length > 1 ? "s" : ""}
          </DialogDescription>
        </DialogHeader>

        <div className="max-h-80 space-y-3 overflow-y-auto">
          {evaluateurs.map((evaluateur, index) => {
            const color = EVALUATOR_COLORS[index % EVALUATOR_COLORS.length]
            const colorClass = EVALUATOR_COLOR_CLASSES[color]
            const initials = `${evaluateur.prenom[0]}${evaluateur.nom[0]}`.toUpperCase()

            return (
              <div key={evaluateur.id} className="flex items-center gap-3 rounded-lg border p-3">
                <div className={cn("flex h-9 w-9 shrink-0 items-center justify-center rounded-full text-sm font-semibold", colorClass)}>
                  {initials}
                </div>
                <div className="min-w-0 flex-1">
                  <p className="truncate font-medium">
                    {evaluateur.prenom} {evaluateur.nom}
                  </p>
                  <p className="text-muted-foreground flex items-center gap-1 truncate text-sm">
                    <Mail className="h-3 w-3 shrink-0" />
                    {evaluateur.email}
                  </p>
                </div>
              </div>
            )
          })}
        </div>
      </DialogContent>
    </Dialog>
  )
}

export default function SessionDetailPage() {
  return (
    <Suspense
      fallback={
        <div className="flex w-full flex-col">
          <div className="mx-auto flex w-full max-w-400 flex-col gap-6 p-6">
            <Skeleton className="h-12 w-64" />
            <div className="grid grid-cols-1 gap-4 sm:grid-cols-2 lg:grid-cols-4">
              {Array.from({ length: 4 }).map((_, i) => (
                <Skeleton key={i} className="h-24 w-full" />
              ))}
            </div>
          </div>
        </div>
      }
    >
      <SessionDetailContent />
    </Suspense>
  )
}
